const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// ================= FULLSCREEN =================
function resize(){
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}
addEventListener("resize", resize);
resize();

// ================= SOAL =================
const questions = [
  {q:"Apa semboyan negara indonesia?", a:["Merah Putih","pancasila","Bhineka tunggal ika"], c:2},
  {q:"dari kerajaan apa kata bhineka tunggal ika?", a:["Mataram","Majapahit","Padjajaran"], c:1},
  {q:"kapan Semboyan bhineka tunggal ika diresmikan?", a:["17 agustus 1945","17 agustus 1950","11 februari 1950"], c:2},
  {q:"kapan semboyan bhineka tunggal ika di perkenalkan?", a:["17 agustus 1950","11 februari 1950","17 agustus 1945"], c:0},
  {q:"berasal dari bahasa Bhineka Tunggal Ika?", a:["Jawa","Jawa kuno","Sunda Kuno"], c:1},
  {q:"Lambang negara?", a:["Garuda","Elang","Rajawali"], c:0},
  {q:"Sila pertama Pancasila?", a:["Kemanusiaan","Ketuhanan","Persatuan"], c:1},
  {q:"Dari kitab apakah semboyan Bhineka Tunggal Ika?", a:["Sutasoma","Al kitab","Al quran"], c:0},
  {q:"Penjajahan Jepang mulai?", a:["1940","1942","1945"], c:1},
  {q:"Siapa yang mencetuskan Bhineka Tunggal Ika pada sidang BPUPK pertama?", a:["Soekarno","Hatta","M. Yamin"], c:2},
  {q:"Siapa presiden pertama Indonesia?", a:["Soekarno","Hatta","Soeharto"], c:0},
  {q:"Lambang garuda pancasila diatur pada pasal?", a:["pasal 37c", "pasal 36a", "pasal 36c"], c:1},
  {q:"Siapa yang mengarang kitab sutasoma?", a:["Mpu Tantular","Mpu Sedah","Mpu Prapanca"], c:0},
  {q: "siapa mpu tantular?", a:["pujangga kerajaan siliwangi","pujangga kerajaan mataram","pujangga kerajaan majapahit"], c:2},
  {q: "apa arti dari kata Bhineka?", a:["berbeda","sama","bersatu"], c:0},
  {q: "siapa raja hayam wuruk?", a:["raja kerajaan mataram","raja kerajaan majapahit","raja kerajaan singasari"], c:1},
  {q: "apa arti dari kata tunggal?", a:["satu","dua","tiga"], c:0},
  {q: "apa arti dari kata ika?", a:["ini","itu","sana"], c:1},
  {q: "apa arti dari kata Bhineka Tunggal Ika?", a:["berbeda beda tetapi tetap satu jua","bersatu dalam perbedaan","satu dalam perbedaan"], c:0},
];

// ================= STATE =================
let idx = 0;
let level = 1;

let enemySpeed = 1.5;
const maxEnemySpeed = 7;

let maxHP = 3;
let hp = 3;

let soldierX = 120;
let enemyX = canvas.width + 200;

let bullet = null;
let shake = 0;
let win = false;
let gameOver = false;

// ================= CLOUD =================
const clouds = [
  {x:100,y:80,s:1},
  {x:400,y:120,s:0.8},
  {x:700,y:60,s:1.2},
];

// ================= UTIL =================
const groundY = () => canvas.height * 0.78;

// ================= BACKGROUND =================
function drawBackground(){
  const sky = ctx.createLinearGradient(0,0,0,groundY());
  sky.addColorStop(0,"#87CEEB");
  sky.addColorStop(1,"#E0F6FF");
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,canvas.width,groundY());

  // awan
  ctx.fillStyle="rgba(255,255,255,0.9)";
  clouds.forEach(c=>{
    ctx.beginPath();
    ctx.arc(c.x,c.y,30*c.s,0,Math.PI*2);
    ctx.arc(c.x+35,c.y+10,25*c.s,0,Math.PI*2);
    ctx.arc(c.x-35,c.y+10,25*c.s,0,Math.PI*2);
    ctx.fill();
    c.x -= 0.3*c.s;
    if(c.x < -120) c.x = canvas.width + 120;
  });

  // tanah
  ctx.fillStyle="#3CB371";
  ctx.fillRect(0,groundY(),canvas.width,canvas.height-groundY());

  // pohon
  for(let i=0;i<6;i++){
    const x = 150 + i*(canvas.width/6);
    ctx.fillStyle="#8B5A2B";
    ctx.fillRect(x,groundY()-90,22,90);
    ctx.fillStyle="#2E8B57";
    ctx.beginPath();
    ctx.arc(x+11,groundY()-110,45,0,Math.PI*2);
    ctx.fill();
  }
}

// ================= SOLDIER =================
function drawSoldier(x, flip=false, enemy=false){
  const y = groundY();
  ctx.save();

  if(shake) ctx.translate(Math.random()*shake, Math.random()*shake);

  if(flip){
    ctx.translate(x+70,0);
    ctx.scale(-1,1);
    x=0;
  }

  // kaki
  ctx.fillStyle="#333";
  ctx.fillRect(x+25,y-15,12,15);
  ctx.fillRect(x+45,y-15,12,15);

  // badan
  ctx.fillStyle = enemy ? "#8B0000" : "#556B2F";
  ctx.fillRect(x+20,y-85,40,70);

  // tangan
  ctx.fillStyle="#FFDAB9";
  ctx.fillRect(x+8,y-75,12,40);
  ctx.fillRect(x+60,y-75,12,40);

  // kepala
  ctx.beginPath();
  ctx.arc(x+40,y-110,18,0,Math.PI*2);
  ctx.fill();

  // helm
  ctx.fillStyle = enemy ? "#550000" : "#2F4F2F";
  ctx.beginPath();
  ctx.arc(x+40,y-115,20,Math.PI,0);
  ctx.fill();

  // senjata
  ctx.fillStyle="#111";
  ctx.fillRect(x+70,y-70,60,8);
  ctx.fillRect(x+130,y-68,12,4);

  ctx.restore();
}

// ================= UI =================
function drawHP(){
  ctx.fillStyle="#222";
  ctx.fillRect(20,20,200,20);
  ctx.fillStyle="#ff4444";
  ctx.fillRect(20,20,(hp/maxHP)*200,20);
  ctx.strokeStyle="#fff";
  ctx.strokeRect(20,20,200,20);
}

function drawInfo(){
  ctx.fillStyle="#fff";
  ctx.font="18px Arial";
  ctx.fillText("LEVEL "+level,canvas.width-120,28);
  ctx.fillText("Enemy Speed: "+enemySpeed.toFixed(1),20,60);
}

// ================= QUESTION =================
const buttons=[];
function drawQuestion(){
  if(win||gameOver) return;

  ctx.fillStyle="rgba(0,0,0,0.6)";
  ctx.fillRect(canvas.width/2-320,40,640,55);
  ctx.fillStyle="#fff";
  ctx.font="18px Arial";
  ctx.textAlign="center";
  ctx.fillText(questions[idx].q,canvas.width/2,75);

  buttons.length=0;
  questions[idx].a.forEach((t,i)=>{
    const x=canvas.width/2-230+i*170;
    const y=canvas.height-90;
    ctx.fillStyle="#fff";
    ctx.fillRect(x,y,150,45);
    ctx.strokeStyle="#ff0000";
    ctx.strokeRect(x,y,150,45);
    ctx.fillStyle="#000";
    ctx.fillText(t,x+75,y+28);
    buttons.push({x,y,w:150,h:45,i});
  });
}

// ================= BULLET =================
function drawBullet(){
  if(!bullet) return;
  ctx.fillStyle="#ffeb3b";
  ctx.beginPath();
  ctx.arc(bullet.x,bullet.y,6,0,Math.PI*2);
  ctx.fill();
  bullet.x += 14;
  if(bullet.x > enemyX){
    bullet=null;
    enemyX = canvas.width + 200;
  }
}

// ================= INPUT =================
canvas.addEventListener("click",e=>{
  const r=canvas.getBoundingClientRect();
  const mx=e.clientX-r.left;
  const my=e.clientY-r.top;

  if(win||gameOver){
    location.reload();
    return;
  }

  buttons.forEach(b=>{
    if(mx>b.x&&mx<b.x+b.w&&my>b.y&&my<b.y+b.h){
      if(b.i===questions[idx].c){
        bullet={x:soldierX+135,y:groundY()-70};
        soldierX+=35;

        idx++;
        if(idx>=questions.length){
          idx=0;
          level++;
          enemySpeed += 0.8;
        }
        if(soldierX>canvas.width-160) win=true;
      }else{
        
        enemySpeed = Math.min(enemySpeed + 0.6, maxEnemySpeed);
        shake = 12;
      }
    }
  });
});

// ================= LOOP =================
function animate(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawBackground();
  drawHP();
  drawInfo();

  drawSoldier(soldierX,false,false);

  enemyX -= enemySpeed;
  drawSoldier(enemyX,true,true);

   
  if(enemyX < soldierX+60){
    hp--;
    shake=15;
    enemyX = canvas.width+200;
    if(hp<=0) gameOver=true;
  }

  drawBullet();
  drawQuestion();

  if(win||gameOver){
    ctx.fillStyle="rgba(0,0,0,0.7)";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle=win?"#00ff99":"#ff5555";
    ctx.font="48px Arial";
    ctx.textAlign="center";
    ctx.fillText(win?"KAMU MENANG 🎉":"KAMU KALAH",canvas.width/2,canvas.height/2);
    ctx.font="20px Arial";
    ctx.fillText("Klik untuk Main Lagi",canvas.width/2,canvas.height/2+40);
  }

  shake=Math.max(0,shake-1);
  requestAnimationFrame(animate);
}
animate();
