//The grid where the network is positioned
//HAs some helper functions 
class Grid {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.grid = new Array(x * y).fill(0);

    }

    empty() {
        this.grid = new Array(this.x * this.y).fill(0);
    }

    inBounds(x, y) {
        let bounds = x >= 0 && x < this.x && y >= 0 && y < this.y;
        return bounds;
    }

    getIndex(x, y) {
        return (y * this.x) + x;
    }

    getElement(x, y) {
        return this.grid[this.getIndex(x, y)];
    }


    addNode(node) {
        let x = Math.round(node.pos.x);
        let y = Math.round(node.pos.y);

        if (this.inBounds(x, y)) {
            let i = this.getIndex(x, y);
            if (this.grid[i] === 0) {
                this.grid[i] = node;
                return true;
            }
        }
        return false;

    }

}