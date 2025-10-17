// --- Global Variables ---
const departments = ["Cardiology","Orthopedics","Pharmacy"];
let queues = {Cardiology:[], Orthopedics:[], Pharmacy:[]};
let myTokenNumber = null;
let myDept = "Cardiology";
let avgChart = null;
let qrCodeObj = null;

// --- Elements ---
const takeTokenBtn = document.getElementById("takeToken");
const myTokenEl = document.getElementById("myToken");
const waitTimeEl = document.getElementById("waitTime");
const queueDisplay = document.getElementById("queueDisplay");
const departmentSelect = document.getElementById("departmentSelect");
const nextTokenBtn = document.getElementById("nextTokenBtn");
const qrcodeDiv = document.getElementById("qrcode");
const downloadQRBtn = document.getElementById("downloadQR");

const patientTab = document.getElementById("patientTab");
const adminTab = document.getElementById("adminTab");
const patientView = document.getElementById("patientView");
const adminView = document.getElementById("adminView");
const queuesDiv = document.getElementById("queues");
const avgChartCanvas = document.getElementById("avgChart");

// --- Helper Functions ---
function getRandomColor(){
  const colors = ["#4caf50","#2196f3","#ff5722","#9c27b0","#ffc107"];
  return colors[Math.floor(Math.random()*colors.length)];
}

function speak(text,lang="en-US"){
  const msg = new SpeechSynthesisUtterance(text);
  msg.lang = lang;
  window.speechSynthesis.speak(msg);
}

function notifyPatient(tokenNumber){
  if(Notification.permission==="granted"){
    new Notification("Smart Queue",{
      body:`Token ${tokenNumber} is now being served!`,
      icon:"https://img.icons8.com/fluency/48/hospital-room.png"
    });
  }
}

// --- Take Token ---
function takeToken(){
  myDept = departmentSelect.value;
  const queue = queues[myDept];
  myTokenNumber = queue.length + 1;
  const color = getRandomColor();
  queue.push({number:myTokenNumber,color});

  myTokenEl.textContent = myTokenNumber;
  myTokenEl.style.backgroundColor = color;

  waitTimeEl.textContent = `Approx. wait: ${queue.length*5} min`;

  speak(`Your token is ${myTokenNumber}`,"en-US");
  speak(`మీ టోకెన్ సంఖ్య ${myTokenNumber}`,"te-IN");

  qrcodeDiv.innerHTML = "";
  qrCodeObj = new QRCode(qrcodeDiv,{
    text:`Dept: ${myDept}\nToken:${myTokenNumber}`,
    width:120,
    height:120
  });

  displayQueue();
  displayAdminQueues();
}

// --- Download QR ---
downloadQRBtn.addEventListener("click", ()=>{
  if(!qrCodeObj) return;
  const img = qrcodeDiv.querySelector("img") || qrcodeDiv.querySelector("canvas");
  if(img){
    const link = document.createElement("a");
    link.href = img.src;
    link.download = `${myDept}_Token${myTokenNumber}.png`;
    link.click();
  }
});

// --- Next Token ---
function nextToken(){
  const queue = queues[myDept];
  if(queue.length===0) return;
  queue.shift();

  if(queue.length>0){
    speak(`Now serving token ${queue[0].number}`,"en-US");
    speak(`ఇప్పుడు సర్వ్ అవుతున్న టోకెన్ ${queue[0].number}`,"te-IN");
    notifyPatient(queue[0].number);
  }

  displayQueue();
  displayAdminQueues();
}

// --- Display Patient Queue ---
function displayQueue(){
  const queue = queues[myDept];
  queueDisplay.innerHTML="";
  queue.forEach((t,i)=>{
    const div=document.createElement("div");
    div.classList.add("queue-card");
    div.style.backgroundColor=t.color;
    div.textContent=t.number;
    if(i===0) div.classList.add("current");
    queueDisplay.appendChild(div);
  });
}

// --- Admin Dashboard ---
function displayAdminQueues(){
  queuesDiv.innerHTML="";
  const labels = [];
  const data = [];

  departments.forEach(dept=>{
    const deptDiv=document.createElement("div");
    const title=document.createElement("h3");
    title.textContent=dept;
    deptDiv.appendChild(title);

    const qDiv=document.createElement("div");
    qDiv.classList.add("queue-cards");
    queues[dept].forEach((t,i)=>{
      const div=document.createElement("div");
      div.classList.add("queue-card");
      div.style.backgroundColor=t.color;
      div.textContent=t.number;
      if(i===0) div.classList.add("current");
      qDiv.appendChild(div);
    });
    deptDiv.appendChild(qDiv);
    queuesDiv.appendChild(deptDiv);

    labels.push(dept);
    data.push(queues[dept].length*5);
  });

  if(avgChart) avgChart.destroy();
  avgChart = new Chart(avgChartCanvas,{
    type:"bar",
    data:{
      labels: labels,
      datasets:[{
        label:"Avg Wait Time (min)",
        data: data,
        backgroundColor: labels.map(()=>getRandomColor())
      }]
    },
    options:{
      responsive:true,
      plugins:{legend:{display:false},title:{display:true,text:'Average Waiting Time per Department'}},
      scales:{y:{beginAtZero:true}}
    }
  });
}

// --- Tabs ---
patientTab.addEventListener("click",()=>{
  patientView.style.display="block";
  adminView.style.display="none";
  patientTab.classList.add("active");
  adminTab.classList.remove("active");
});
adminTab.addEventListener("click",()=>{
  patientView.style.display="none";
  adminView.style.display="block";
  patientTab.classList.remove("active");
  adminTab.classList.add("active");
  displayAdminQueues();
});

// --- Event Listeners ---
takeTokenBtn.addEventListener("click",takeToken);
nextTokenBtn.addEventListener("click",nextToken);

// --- Notification Permission ---
if("Notification" in window) Notification.requestPermission();
