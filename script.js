import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js";
import {
  getFirestore,
  doc,
  setDoc
} from "https://www.gstatic.com/firebasejs/10.12.4/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDKckeNjofoLUyGQupfjUehAibhvuxIM-0",
  authDomain: "august-1-meeting.firebaseapp.com",
  projectId: "august-1-meeting",
  storageBucket: "august-1-meeting.firebasestorage.app",
  messagingSenderId: "774814797272",
  appId: "1:774814797272:web:4f71e41b652507a36f36ad",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const data = JSON.parse(localStorage.getItem("augustMeetingData")) || {
  name: "",
  area: "",
  time: "",
  menus: [],
  comment: ""
};

let currentStep = 0;

window.goToStep = goToStep;
window.saveName = saveName;
window.selectArea = selectArea;
window.saveOtherArea = saveOtherArea;
window.selectTime = selectTime;
window.saveOtherTime = saveOtherTime;
window.toggleMenu = toggleMenu;
window.saveOtherMenu = saveOtherMenu;
window.finishMenu = finishMenu;
window.saveComment = saveComment;
window.skipComment = skipComment;
window.submitAnswer = submitAnswer;
window.showEditChoices = showEditChoices;
window.showOther = showOther;
window.showResult = showResult;
window.restart = restart;

function saveData() {
  localStorage.setItem("augustMeetingData", JSON.stringify(data));
}

function goToStep(step) {
  currentStep = step;

  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  const target = step === 0 ? "startScreen" : `step${step}`;
  document.getElementById(target).classList.add("active");

  updateProgress();

  if (step === 6) {
    renderSummary("summaryBox");
  }

  if (step === 7) {
    renderSummary("completeBox");
  }
}

function updateProgress() {
  const progressText = document.getElementById("progressText");
  const progressFill = document.getElementById("progressFill");

  if (currentStep === 0) {
    progressText.textContent = "시작";
    progressFill.style.width = "0%";
    return;
  }

  if (currentStep >= 1 && currentStep <= 6) {
    progressText.textContent = `${currentStep} / 6`;
    progressFill.style.width = `${(currentStep / 6) * 100}%`;
    return;
  }

  progressText.textContent = "완료";
  progressFill.style.width = "100%";
}

function saveName() {
  const nameInput = document.getElementById("nameInput");
  const name = nameInput.value.trim();

  if (!name) {
    alert("이름이나 닉네임을 입력해 주세요.");
    nameInput.focus();
    return;
  }

  data.name = name;
  saveData();
  goToStep(2);
}

function selectArea(area) {
  data.area = area;
  saveData();
  markSelected("step2", area);

  setTimeout(() => {
    goToStep(3);
  }, 300);
}

function saveOtherArea() {
  const value = document.getElementById("areaOtherInput").value.trim();

  if (!value) {
    alert("지역을 입력해 주세요.");
    return;
  }

  data.area = value;
  saveData();
  goToStep(3);
}

function selectTime(time) {
  data.time = time;
  saveData();
  markSelected("step3", time);

  setTimeout(() => {
    goToStep(4);
  }, 300);
}

function saveOtherTime() {
  const value = document.getElementById("timeOtherInput").value.trim();

  if (!value) {
    alert("시간을 입력해 주세요.");
    return;
  }

  data.time = value;
  saveData();
  goToStep(4);
}

function toggleMenu(menu, button) {
  if (data.menus.includes(menu)) {
    data.menus = data.menus.filter(item => item !== menu);
    button.classList.remove("selected");
  } else {
    data.menus.push(menu);
    button.classList.add("selected");
  }

  saveData();
}

function saveOtherMenu() {
  const input = document.getElementById("menuOtherInput");
  const value = input.value.trim();

  if (!value) {
    alert("메뉴를 입력해 주세요.");
    return;
  }

  if (!data.menus.includes(value)) {
    data.menus.push(value);
  }

  input.value = "";
  saveData();
  alert("메뉴가 추가되었습니다.");
}

function finishMenu() {
  if (data.menus.length === 0) {
    alert("메뉴를 하나 이상 선택해 주세요.");
    return;
  }

  goToStep(5);
}

function saveComment() {
  data.comment = document.getElementById("commentInput").value.trim();
  saveData();
  goToStep(6);
}

function skipComment() {
  data.comment = "";
  document.getElementById("commentInput").value = "";
  saveData();
  goToStep(6);
}

function renderSummary(targetId) {
  const target = document.getElementById(targetId);

  target.innerHTML = `
    <p><strong>이름</strong><br>${escapeHtml(data.name)}</p>
    <p><strong>선택한 지역</strong><br>${escapeHtml(data.area)}</p>
    <p><strong>선택한 시간</strong><br>${escapeHtml(data.time)}</p>
    <p><strong>선택한 메뉴</strong><br>${data.menus.map(escapeHtml).join(", ")}</p>
    <p><strong>추가 의견</strong><br>${escapeHtml(data.comment || "없음")}</p>
  `;
}

async function submitAnswer() {
  const userId = getUserId();

  await setDoc(doc(db, "responses", userId), {
    name: data.name,
    area: data.area,
    time: data.time,
    menus: data.menus,
    comment: data.comment,
    submittedAt: new Date().toISOString()
  });

  saveData();
  goToStep(7);
}

function showEditChoices() {
  document.getElementById("editBox").classList.toggle("active");
}

function showOther(type) {
  if (type === "area") {
    document.getElementById("areaOtherBox").classList.add("active");
  }

  if (type === "time") {
    document.getElementById("timeOtherBox").classList.add("active");
  }

  if (type === "menu") {
    document.getElementById("menuOtherBox").classList.add("active");
  }
}

function showResult() {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  document.getElementById("resultScreen").classList.add("active");
  document.getElementById("progressText").textContent = "결과";
  document.getElementById("progressFill").style.width = "100%";
  renderSummary("resultBox");
}

function restart() {
  goToStep(0);
}

function markSelected(stepId, value) {
  const buttons = document.querySelectorAll(`#${stepId} .option-list button`);

  buttons.forEach(button => {
    button.classList.toggle("selected", button.textContent.trim() === value);
  });
}

function restoreInputs() {
  document.getElementById("nameInput").value = data.name;
  document.getElementById("commentInput").value = data.comment;

  document.querySelectorAll("#step4 .menu-list button").forEach(button => {
    const value = button.textContent.trim();
    button.classList.toggle("selected", data.menus.includes(value));
  });
}

function getUserId() {
  let userId = localStorage.getItem("augustMeetingUserId");

  if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem("augustMeetingUserId", userId);
  }

  return userId;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

restoreInputs();
updateProgress();