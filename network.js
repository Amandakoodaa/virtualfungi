//The HUDGE class
//Represents the whole network structure and is responsible of its algorithm.
class Network {
    constructor(grid) {
        //All of the nodes in this network
        this.nodes = [];
        //All of the branches in this network
        this.branches = [];
        //THe grid that the network is in
        this.grid = grid;
        //THe tips/nodes currently growing 
        this.growingTips = [];
        //Tips/nodes that will be growing next
        this.nextTips = [];
        //THe new branches that were created (helps with drawing the network and run time of the code)
        this.newBranches = [];
        //Is this network growing or shrinking
        this.growing = true;
        //The conflicts that are not yet found by the network
        this.conflicts = conflicts;

        //Initializing the network in the middle of the canvas
        let pos = createVector(this.grid.x / 2, this.grid.y / 2);
        let startNode = new Node(pos);
        //If starting node is added to the grid
        if (this.grid.addNode(startNode)) {
            //Making stuff so that the network accually grows from the node
            let dir = createVector(random(-100, 100), random(-100, 100)).normalize();

            this.nodes.push(startNode);
            this.growingTips.push(startNode);

            let root = new Branch(null, pos, dir, startNode, null);
            this.branches.push(root);
            startNode.branches.push(root);
            this.newBranches.push(root);
        }
    }
    //Calculates the influence of nutrients (environmental clonflicts)
    nutrientInfluence(node) {
        let num = 0;
        let dir = createVector(0, 0);
        // Go through all of the conflicts that are not found yet
        for (let nutrient of this.conflicts) {
            //Calc differeence vector
            let diff = p5.Vector.sub(nutrient.pos, node.pos);
            // Calc the size of difference
            let dSquare = diff.magSq();
            // If the size is within the radius^2 then add it to the nutrient influence vector
            if (dSquare > 0 && dSquare < nutrient.radius * nutrient.radius) {
                diff.normalize();
                let strength = nutrient.strength / dSquare;
                dir.add(diff.mult(strength));
                num++;
            }
        }
        //If nutrients found then normalize the voctor
        if (dir.magSq() > 0) {
            dir.normalize();
        }
        // Returns the direction the tip should grow in according to nutrient influence
        // Also the density of nutrients in the are
        return { dir: dir, density: num };
    }

    //Do almost the same stuff for the neighbours as for the nutrients
    neighbourInfluence(node) {
        let num = 0;
        // Here we for some reason use position (x,y) and not vector
        //I might have had a good reason for this but now I don't remember
        let x = Math.round(node.pos.x);
        let y = Math.round(node.pos.y);
        //Neighbour influence values x and y
        let x2 = 0;
        let y2 = 0;

        //Square of neighboring area range
        let square = range * range;
        // Get the range for neighbours
        let minX = Math.max(0, x - range);
        let maxX = Math.min(this.grid.x - 1, x + range);

        let minY = Math.max(0, y - range);
        let maxY = Math.min(this.grid.y - 1, y + range);
        //Go through range
        for (let i = minX; i <= maxX; i++) {
            for (let j = minY; j <= maxY; j++) {

                let candidate = this.grid.getElement(i, j);

                if (candidate !== 0 && candidate !== node) {
                    //Calculate the distance between the vectors
                    let x3 = node.pos.x - candidate.pos.x;
                    let y3 = node.pos.y - candidate.pos.y;

                    let dSquare = x3 * x3 + y3 * y3;
                    // If the neighbour is within the range add it to the vector
                    if (dSquare > 0 && dSquare < square) {
                        x2 += (x3 / dSquare);
                        y2 += (y3 / dSquare);
                        num++;
                    }
                }
            }
        }
        //Distance
        const dis = sqrt(x2 * x2 + y2 * y2);
        // Check for invalid distance of x2 and y2
        if (dis > 0) {
            //Invert distance so hypha tip doesn't grow towards neighbours
            const invertDis = 1 / Math.sqrt(dis);
            x2 *= invertDis;
            y2 *= invertDis;
        }
        //Return stuff
        return { dir: createVector(x2, y2), density: num };
    }

    //Does branching for the hypha tips
    branch(dir, node) {
        // Calc witch side of the original branch we want to branch on
        let side = Math.floor(Math.random() * 2) * 2 - 1;
        // Add some noise to the angle
        let angle = side * random(0.15, 0.9) + randomGaussian() * branchNoise;
        let dir2 = dir.copy().rotate(angle).normalize();
        //New position
        let pos2 = node.pos.copy().add(dir2.copy().mult(growthStep));
        let x2 = Math.round(pos2.x);
        let y2 = Math.round(pos2.y);
        //If the position is empty and within bounds then branch
        if (this.grid.inBounds(x2, y2) && this.grid.getElement(x2, y2) === 0) {
            let node2 = new Node(pos2);
            //IF adding node is succesfull
            if (this.grid.addNode(node2)) {
                //Do a lot of stuff
                let pBranch = node.branches[node.branches.length - 1];
                let branch2 = new Branch(pBranch, node.pos, dir2, node, node2);
                this.nodes.push(node2);
                this.branches.push(branch2);
                node.branches.push(branch2);
                node2.branches.push(branch2);
                this.nextTips.push(node2);
                this.newBranches.push(branch2);
            }
        }


    }

    //The big growing function
    grow() {
        //making next growing tips/nodes empty
        this.nextTips = [];
        //Go through the growing tips
        for (let i = 0; i != this.growingTips.length; i++) {
            let node = this.growingTips[i];

            if (node.branches.length > 0) {
                //Take the last branch of the node
                let pBranch = node.branches[node.branches.length - 1];
                //Forward persistent
                let dir = pBranch.dir.copy().mult(forwardPersistence);
                //Neighbour avoidance
                let neighbour = this.neighbourInfluence(node);
                //Nutrient influence
                let nutrient = this.nutrientInfluence(node);
                let avoid = neighbour.dir;
                let density = neighbour.density;

                dir.add(avoid.mult(neighbourAvoidance));
                dir.add(nutrient.dir.mult(nutrientWeight));
                //Lets add some noise
                let noiseValue = randomGaussian() * noiseV;
                dir.rotate(noiseValue);
                dir.normalize();
                //Next porition
                let newPos = node.pos.copy().add(dir.copy().mult(growthStep));

                let x = Math.round(newPos.x);
                let y = Math.round(newPos.y);
                //If the next position is in bounds
                if (this.grid.inBounds(x, y)) {
                    //If the next position is empty
                    if (this.grid.getElement(x, y) === 0) {
                        let newNode = new Node(newPos);
                        //LEts add the new position
                        if (this.grid.addNode(newNode)) {
                            let newBranch = new Branch(pBranch, node.pos, dir, node, newNode);
                            this.nodes.push(newNode);
                            this.branches.push(newBranch);
                            node.branches.push(newBranch);
                            newNode.branches.push(newBranch);
                            this.nextTips.push(newNode);
                            this.newBranches.push(newBranch);
                            let conflict = this.conflicts.find(n => p5.Vector.dist(n.pos, newPos) < 1);
                            if (conflict) {
                                conflict.found = true;
                                this.conflicts = this.conflicts.filter(n => n !== conflict);
                                console.log(this.conflicts.length)
                            }
                            //If the tip has space to branch then branch
                            if (density < branchingD) {
                                this.branch(dir, newNode);
                            }
                        }
                    }
                    //Each node has multiple trys to grow
                    else if (node.growthAttempt < maxAttempts) {
                        this.nextTips.push(node);
                        node.growthAttempt++;
                    }
                }


            }

        }
        //Changes the next growing tips to be the growing tips
        let hold = this.growingTips;
        this.growingTips = this.nextTips;
        this.nextTips = hold;
        //If no tips are growing or the amount of tips is too big then shrink
        if (hold.length === 0 || this.branches.length > 5000) {
            this.growing = false;
        }
    }

    //Shrinks the network 
    shrink() {
        //Shrinks the network from the end of the branches in steps of 10 nodes
        let steps = 10;
        this.branches.length = max(this.branches.length - steps, 0);
        this.nodes.length = max(this.nodes.length - steps, 1);
        //IF only the starting node is left then makes the network grow
        if (this.nodes.length === 1) {
            this.growing = true;
            this.nodes[0].growthAttempt = 0;
            this.growingTips = [];
            this.newBranches = [];
            this.growingTips.push(this.nodes[0]);
            this.nodes[0].branches.pop();
            this.grid.empty();
            conflicts.forEach(n => n.found = false);
            conflicts.forEach(n => n.soundPayed = false);
            this.conflicts = conflicts;
            background(col);
        }
    }
    //Draws the network
    show() {
        //If the network is growing then only add the new branches
        if (this.growing) {
            for (let branch of this.newBranches) {
                branch.show();
            }
            for (let tip of this.growingTips) {
                tip.show();
            }
        } else {
            for (let branch of this.branches) {
                branch.show();
                blendMode(REMOVE);
                blendMode(BLEND);
            }

        }
        this.newBranches = [];
    }
}