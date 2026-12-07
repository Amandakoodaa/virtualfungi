let network;
let grid;
let col = 20;
let w;
let h;
let seed = 1;
let img, img2;
let speed = 30;
let count = 0;

let searchInput;
let searchText = "";
let dataInfo = [];
let conflicts = [];

let scl = 3;
let cols, rows;
//VAriables for the algorithm.
//If changed cool things happen
let range = 10;
let branchingD = 14;
let neighbourAvoidance = 0.8;
let nutrientWeight = 2.0;
let forwardPersistence = 1.0;
let noiseV = 0.4;
let branchNoise = 0.3;
let growthStep = 1;
let maxAttempts = 3;

async function setup() {
    w = windowWidth;
    h = windowHeight;

    textFont('Verdana');

    createCanvas(w, h);
    //Background image for the canvas making it noisy-looking
    img2 = loadImage('photos/IMG_20220510_0039 (1).jpg');
    //Load data from api and parse it
    const response = await fetch('https://ejatlas.org/api/v1/conflicts/?limit=50&offset=&search=')
    const data = await response.json();
    dataInfo = data.results;
    conflicts = dataInfo.map(i => new Conflict(i));
    //Scales the grid
    cols = floor(w / scl);
    rows = floor(h / scl);
    //Creates a grid
    grid = new Grid(cols, rows);
    //Adds an event listener for the search bar
    searchInput = select("#searchInput");
    searchInput.elt.addEventListener("keydown", handleSearch);
    //Creates a network
    network = new Network(grid);
    //CHange the frame rate according to set variables
    frameRate(speed);

    pixelDensity(1);
    background(col);

    //Make some noise
    img = createImage(w, h);
    img.loadPixels();
    for (let i = 0; i < 200000; i++) {
        let x = round(random(0, w));
        let y = round(random(0, h));
        let i = (x + y * w) * 4;
        img.pixels[i + 0] = 0;
        img.pixels[i + 1] = 0;
        img.pixels[i + 2] = 0;
        img.pixels[i + 3] = 255;
    }
    img.updatePixels();

}

function draw() {
    if (network) {
        if (network.growing) {
            //Grow network. Check network grow function
            network.grow();
        } else {
            background(col, 60);
            //Shrink network. check network class
            network.shrink();
        }

        //Draw network
        network.show();
        //Some effects
        blendMode(DARKEST);
        image(img2, 0, 0, w, h);
        image(img, 0, 0);
        blendMode(BLEND);
        //Draws each conflict object
        conflicts.forEach(n => n.show())
    }
}
// Called when a search is made
async function handleSearch(event) {
    //Enter pressed
    if (event.key === "Enter") {
        searchText = searchInput.value();

        //Fetch the result of search
        const response = await fetch('https://ejatlas.org/api/v1/conflicts/?search=' + searchText + '&limit=50&offset=0');
        const data = await response.json();
        dataInfo = data.results;
        conflicts = dataInfo.map(i => new Conflict(i));

        //Make new grid and network
        if (network) {
            grid = new Grid(cols, rows);
            conflicts = dataInfo.map(i => new Conflict(i));
            network = new Network(grid);
            background(col);
            blendMode(DARKEST);
            image(img, 0, 0);
            blendMode(BLEND);
        }
    }
}
//Making stuff responsive.
//Lets create new grid and network everytime the window is resized 
function windowResized() {
    w = windowWidth;
    h = windowHeight;

    pixelDensity(1);
    resizeCanvas(w, h);

    cols = floor(w / scl);
    rows = floor(h / scl);

    grid = new Grid(cols, rows);
    conflicts = dataInfo.map(i => new Conflict(i));
    network = new Network(grid);


    img = createImage(w, h);
    img.loadPixels();

    for (let i = 0; i < 200000; i++) {
        let x = floor(random(w));
        let y = floor(random(h));
        let index = (x + y * w) * 4;

        img.pixels[index + 0] = 0;
        img.pixels[index + 1] = 0;
        img.pixels[index + 2] = 0;
        img.pixels[index + 3] = 255;
    }

    img.updatePixels();

    background(col);
}
