const polygonSides = document.getElementById("label")
const polygonSidesSlider = document.getElementById("shapePolygonCount")
const radiantLevel = document.getElementById("radiantLevel")
const radiantLevelSlider = document.getElementById("radiantLevelSlider")

polygonSides.textContent = "Sides: " + polygonSidesSlider.value
radiantLevel.textContent = "Radiant: " + radiantLevelSlider.value
 


const canvas = document.getElementById("canvas")
const ctx = canvas.getContext("2d")
canvas.width = window.innerWidth
canvas.height = window.innerHeight

function darkenRGB(rgb, darken) {
    if (typeof rgb !== "string") {
        console.error("Invalid input to darkenRGB:", rgb);
        return "rgb(0, 0, 0)";
    }

    let match = rgb.match(/\d+/g)
    if (!match || match.length < 3) return rgb; 
    
    let r = Math.max(0, parseInt(match[0], 10) - darken);
    let g = Math.max(0, parseInt(match[1], 10) - darken);
    let b = Math.max(0, parseInt(match[2], 10) - darken);

    return `rgb(${r}, ${g}, ${b})`;
}

var polygonColors = [
    "rgb(255, 228, 107)",
    "rgb(252, 118, 118)",
    "rgb(118, 140, 252)",
    "rgb(252, 166, 68)",
    "rgb(56, 183, 100)",
    "rgb(74, 102, 189)",
    "rgb(93, 39, 93)",
    "rgb(26, 28, 44)",
    "rgb(6, 0, 17)",
    "rgb(64, 54, 69)",
    "rgb(237, 237, 255)",
    "rgb(0, 0, 0)"
];
function getRadiantColor(time) {
    let r = Math.floor(127.5 * (Math.sin(time) + 1));
    let g = Math.floor(127.5 * (Math.sin(time + (2 * Math.PI / 3)) + 1));
    let b = Math.floor(127.5 * (Math.sin(time + (4 * Math.PI / 3)) + 1));

    return `rgb(${r}, ${g}, ${b})`;
}
/**
 *  this.polygonalnames = [
            "Triangle", "Square", "Pentagon", "Hexagon", "Heptagon",
            "Octagon", "Nonagon", "Decagon", "Hendecagon", "Dodecagon",
            "Tridecagon", "Tetradecagon", "Pentadecagon", "Hexadecagon",
            "Heptadecagon", "Octadecagon", "Enneadecagon", "Icosagon"
        ]
        this.radiantnames = ["Radiant", "Gleaming", "Luminous", "Lustruous"]
 */

class RadiantStar {
    constructor(x, y, rotSpeed, points, ins, host, sizeAmp, isLustrous) {
        this.x = host.x;
        this.y = host.y;
        this.rotSpeed = rotSpeed;
        this.host = host;
        this.minSize = isLustrous ? (host.minStarSize*sizeAmp)  : (-host.maxStarSize*sizeAmp)
        this.size = host.starSize*sizeAmp
        this.points = points
        this.lustBehavior = isLustrous
        this.ins = ins
        this.ang2 = Math.PI / points
        this.maxSpeed = host.speed
        this.slowingDown = false
        this.rotationupd = 0
        this.ang = 0
        this.mean = null
        this.amplitude = null
        this.maxSize = host.maxStarSize*sizeAmp
        this.sizeAmp = sizeAmp
    }
    draw() {
        this.x = this.host.x
        this.y = this.host.y
        ctx.save()
        ctx.beginPath()
        ctx.translate(this.x, this.y)
        ctx.rotate(this.ang)
        this.mean = (this.minSize+this.maxSize)/2
        this.amplitude = (this.maxSize-this.minSize)/2
        this.size = this.mean+this.amplitude*Math.sin(this.host.speed*this.host.t*3)
        ctx.moveTo(Math.cos(0)*this.size, Math.sin(0)*this.size)
        for (let i = 0; i < 2*this.points+1; i++) {
            let r = (i % 2 === 0) ? this.size : this.size * this.ins
            let angleX = Math.cos(i * this.ang2) * r;
            let angleY = Math.sin(i * this.ang2) * r;
            ctx.lineTo(angleX, angleY)
        }
        ctx.lineJoin = "round"
        ctx.fillStyle = getRadiantColor(this.host.t)
        ctx.strokeStyle = darkenRGB(getRadiantColor(this.host.t), 15)
        ctx.lineWidth = 3
        ctx.globalAlpha = 1
        ctx.fill()
        ctx.stroke()
        ctx.globalAlpha = 1
        ctx.closePath()
        ctx.restore()
    }
    upd() {
        if (this.lustBehavior) {
            this.rotationupd = 0.1 * Math.sin(this.host.speed * (this.host.t/20))
            this.ang += this.rotationupd
        } else {
            if (this.size < 0) {
                this.ang -= (this.host.speed / 10) * this.sizeAmp
            } else if (this.size > 0) {
                this.ang += (this.host.speed / 10) * this.sizeAmp
            }
        }
    }
}
/**
 * this.luminousStar = new RadiantStar(x, y, 0.03, 6, 0.4, this, 0.8)
 *  this.lustrousStar = new RadiantStar(x, y, 0.06, 3, 0.1/(Math.pow(1.08, rad-4)), this, 1.5, true)
 */
class Polygon {
    constructor(x, y, sides, size, radiance, polygonColors) {
        this.x = x;
        this.y = y;
        this.color = polygonColors[sides-3];
        this.t = 0;
        this.sides = sides;
        this.speed = 0.125*Math.pow(1.05 , radiance)
        this.size = size * Math.pow(1.5, sides-3);
        this.radiance = radiance,
        this.polygonColors = polygonColors;
        this.angle = 0
        this.starSize = (14*Math.pow(1.23, (sides-3)))
        this.minStarSize = (13*Math.pow(1.23, (sides-3)))*Math.pow(1.08, (radiance))
        this.maxStarSize = (14*Math.pow(1.23, (sides-3)))*Math.pow(1.08, (radiance))
        this.luminousStar = new RadiantStar(x, y, 0.03, 6, 0.4, this, 0.8);
        this.lustrousStar = new RadiantStar(x, y, 0.06, 3, 0.1/(Math.pow(1.08, radiance-4)), this, 1.5, true);
        this.polygonalnames = [
            "Triangle", "Square", "Pentagon", "Hexagon", "Heptagon",
            "Octagon", "Nonagon", "Decagon", "Hendecagon", "Dodecagon",
            "Tridecagon", "Tetradecagon", "Pentadecagon", "Hexadecagon",
            "Heptadecagon", "Octadecagon", "Enneadecagon", "Icosagon"
        ]
        this.radiantnames = ["Radiant", "Gleaming", "Luminous", "Lustruous"]
        this.auraSize = this.size + 20  + this.size/3 + (this.size/3) * Math.sin(this.t)
    }
    update() {
        this.t += 0.05
        this.angle += 0.08 / this.size
    }
    draw() {
        ctx.save()
        ctx.translate(this.x, this.y)
        ctx.rotate(this.angle)
        ctx.beginPath()
        if (this.radiance > 1) {
            this.color = getRadiantColor(this.t)
            ctx.fillStyle = this.color
            ctx.strokeStyle = darkenRGB(this.color, 15)
            ctx.globalAlpha = 0.7
            ctx.moveTo(this.auraSize * Math.cos(0), this.auraSize * Math.sin(0))
            for (let i = 0; i < this.sides+1; i++) {
                ctx.lineTo(
                    this.auraSize * Math.cos((Math.PI * 2 * i) /  this.sides),
                    this.auraSize * Math.sin((Math.PI * 2 * i) /  this.sides)
                )
            }
            ctx.lineWidth = 3
            ctx.fill()
            ctx.stroke()
            ctx.globalAlpha = 1
        }
        ctx.closePath()
        ctx.restore()
        
        if (this.radiance > 2) {
            this.luminousStar.draw()
        }
        if (this.radiance > 3) {
            this.lustrousStar.draw()
        }

        ctx.save()
        ctx.translate(this.x, this.y)
        ctx.rotate(this.angle)
        ctx.beginPath()
        if (this.radiance > 0) {
            this.color = getRadiantColor(this.t)
        } else if (this.radiance == 0) {
            this.color = this.polygonColors[this.sides-3]
        }
        ctx.fillStyle = this.color
        ctx.strokeStyle = darkenRGB(this.color, 15)
        ctx.moveTo(this.size * Math.cos(0), this.size * Math.sin(0))
        for (let i = 0; i < this.sides+1; i++) {
            ctx.lineTo(
                this.size * Math.cos((Math.PI * 2 * i) /  this.sides),
                this.size * Math.sin((Math.PI * 2 * i) /  this.sides)
            )
        }
        ctx.lineWidth = 3
        ctx.lineJoin = "round"
        ctx.fill()
        ctx.stroke()
        ctx.closePath()
        ctx.restore()
    }
}
let poly = new Polygon(canvas.width / 2, canvas.height / 2, polygonSidesSlider.value, 0, 0, polygonColors)

function drawGrid(gridSize) {
    let x = gridSize;
    let y = gridSize;

    for (let i = x; i < canvas.width; i += gridSize) {
        ctx.moveTo(i, 0)
        ctx.lineTo(i, canvas.height)
    }
    
    for (let i = y; i < canvas.height; i += gridSize) {
        ctx.moveTo(0, i)
        ctx.lineTo(canvas.width, i)
    }
    ctx.lineWidth = 0.2
    ctx.stroke()
}

setInterval(() => {
    poly.update()
    if (poly.radiance > 2) {
        poly.luminousStar.upd()
    }
    if (poly.radiance > 3) {
        poly.lustrousStar.upd()
    }
}, 1000/60)
polygonSidesSlider.addEventListener("input", () => {
    polygonSides.textContent = "Sides: " + polygonSidesSlider.value
    poly.luminousStar = new RadiantStar(poly.x, poly.y, 0.03, 6, 0.4, poly, 2.2);
    poly.lustrousStar = new RadiantStar(poly.x, poly.y, 0.06, 3, 0.1/(Math.pow(1.08, poly.radiance-4)), poly, 4, poly);
})
radiantLevelSlider.addEventListener("input", () => {
    radiantLevel.textContent = "Radiant: " + radiantLevelSlider.value

    poly.luminousStar = new RadiantStar(poly.x, poly.y, 0.03, 6, 0.4, poly, 2.2);
    poly.lustrousStar = new RadiantStar(poly.x, poly.y, 0.06, 3, 0.1/(Math.pow(1.08, poly.radiance-4)), poly, 4, poly);
})
function render() {
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    drawGrid(15)

    poly.x = canvas.width / 2
    poly.y = canvas.height / 2
    poly.sides = polygonSidesSlider.value
    poly.size = 8 * Math.pow(1.35, poly.sides-3)
    poly.radiance = radiantLevelSlider.value || 0
    poly.auraSize = poly.size + poly.size/10 + ((poly.size/5) * Math.pow(1.23, poly.radiance)) + ((poly.size/5) * Math.pow(1.23, poly.radiance)) * Math.sin(poly.t)
    poly.minStarSize = (10*Math.pow(1.23, (poly.sides-3)))*Math.pow(1.08, (poly.radiance))
    poly.maxStarSize = (11*Math.pow(1.23, (poly.sides-3)))*Math.pow(1.08, (poly.radiance))
    poly.starSize = (11*Math.pow(1.23, (poly.sides-3)))
    poly.draw()

    requestAnimationFrame(render)
}
render()