// =============================
// NAVBAR SCROLL EFFECT
// =============================

const navbar = document.querySelector(".navbar");

window.addEventListener("scroll", () => {

    if (window.scrollY > 50) {

        navbar.style.background = "rgba(255,255,255,0.12)";
        navbar.style.backdropFilter = "blur(20px)";
        navbar.style.padding = "14px 35px";

    } else {

        navbar.style.background = "rgba(255,255,255,.06)";
        navbar.style.backdropFilter = "blur(20px)";
        navbar.style.padding = "18px 40px";

    }

});

// =============================
// CURSOR GLOW
// =============================

const glow = document.querySelector(".cursor-glow");

if(glow){

    document.addEventListener("mousemove",(e)=>{

        glow.style.left=e.clientX+"px";
        glow.style.top=e.clientY+"px";

    });

}

// =============================
// BUTTON CLICK EFFECT
// =============================

const buttons=document.querySelectorAll(
".primary-btn,.secondary-btn,.start-btn,.login-btn"
);

buttons.forEach(btn=>{

    btn.addEventListener("click",function(){

        this.style.transform="scale(.95)";

        setTimeout(()=>{

            this.style.transform="";

        },120);

    });

});

// =============================
// HERO IMAGE PARALLAX
// =============================

const image=document.querySelector(".hero-image");

if(image){

    document.addEventListener("mousemove",(e)=>{

        const x=(window.innerWidth/2-e.clientX)/45;
        const y=(window.innerHeight/2-e.clientY)/45;

        image.style.transform=`translate(${x}px,${y}px)`;

    });

}

// =============================
// MODULE FADE ANIMATION
// =============================

const cards=document.querySelectorAll(".module-card");

const observer=new IntersectionObserver((entries)=>{

    entries.forEach(entry=>{

        if(entry.isIntersecting){

            entry.target.classList.add("show");

        }

    });

},{
    threshold:.15
});

cards.forEach(card=>{

    card.classList.add("fade-up");

    observer.observe(card);

});