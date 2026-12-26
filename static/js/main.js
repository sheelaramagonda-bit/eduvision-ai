/* ==========================================
        NAVBAR SCROLL EFFECT
========================================== */

const navbar = document.querySelector(".navbar");

window.addEventListener("scroll", () => {

    if(window.scrollY > 50){

        navbar.style.background = "rgba(8,15,35,.82)";
        navbar.style.backdropFilter = "blur(25px)";
        navbar.style.boxShadow = "0 15px 45px rgba(0,0,0,.35)";
        navbar.style.padding = "14px 32px";

    }

    else{

        navbar.style.background = "rgba(255,255,255,.08)";
        navbar.style.backdropFilter = "blur(25px)";
        navbar.style.boxShadow = "0 10px 40px rgba(0,0,0,.35)";
        navbar.style.padding = "16px 35px";

    }

});


/* ==========================================
        SCROLL REVEAL ANIMATION
========================================== */

const observer = new IntersectionObserver((entries)=>{

    entries.forEach(entry=>{

        if(entry.isIntersecting){

            entry.target.classList.add("show");

        }

    });

},{
    threshold:0.15
});

document.querySelectorAll("section,.info-card,.content-box,.future-content,.conclusion-box")
.forEach(el=>{

    el.classList.add("hidden");

    observer.observe(el);

});


/* ==========================================
        BUTTON RIPPLE EFFECT
========================================== */

document.querySelectorAll(".explore-btn,.back-btn,.start-btn")
.forEach(button=>{

button.addEventListener("click",function(e){

const circle=document.createElement("span");

const diameter=Math.max(this.clientWidth,this.clientHeight);

circle.style.width=circle.style.height=diameter+"px";

circle.style.left=e.offsetX-diameter/2+"px";

circle.style.top=e.offsetY-diameter/2+"px";

circle.classList.add("ripple");

this.appendChild(circle);

setTimeout(()=>{

circle.remove();

},600);

});

});


/* ==========================================
        FLOATING ICON
========================================== */

const icon=document.querySelector(".robot-circle");

let angle=0;

function floatAnimation(){

angle+=0.01;

icon.style.transform=`translateY(${Math.sin(angle)*10}px)`;

requestAnimationFrame(floatAnimation);

}

if(icon){

floatAnimation();

}


/* ==========================================
        PARALLAX BACKGROUND
========================================== */

window.addEventListener("mousemove",(e)=>{

const aurora=document.querySelectorAll(".aurora");

const x=e.clientX/window.innerWidth;

const y=e.clientY/window.innerHeight;

aurora.forEach((a,index)=>{

const move=(index+1)*18;

a.style.transform=`translate(${x*move}px,${y*move}px)`;

});

});