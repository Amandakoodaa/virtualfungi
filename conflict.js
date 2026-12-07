//A class for the data points

class Conflict {
    constructor(data) {
        //Information from the conflict such as name and description
        this.conflict = data;
        //Random position
        this.pos = createVector(round(random(15, windowWidth - 10) / scl), round(random(10, windowHeight - 10) / scl))
        //Has the network found this point
        this.found = false;
        this.strength = 1;
        this.radius = 100;
    }

    show() {
        //Draws the data point
        noStroke();
        fill(220);
        //IF found by the network then show the text
        if (this.found) {
            textSize(11);
            //Sorry for this next line of monstrosity I'm just lazy
            text(this.conflict.headline, this.pos.x * scl, this.pos.y * scl, width - 10 - this.pos.x * scl, height - this.pos.y * scl);
        } else {
            //else draw just a little circle
            circle(this.pos.x * scl, this.pos.y * scl, 1);
        }
    }
}