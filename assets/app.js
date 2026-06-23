const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwCKxlYRXs0EmvmKsDeK1T2aHovHxwlnZ3XzBBF1ePzT1d7saHirn4qRzrnLQUuxmSVTw/exec";

const stations = [
  {
    id: "security",
    routeName: "守護安全",
    tokenName: "安全檔案",
    title: "任務一 / 收集安全檔案",
    prompt: "請根據題目選出正確答案。",
    imageClass: "image-security",
    imageCaption: "資料圖像：香港城市線、升旗場景或國安教育相關視覺",
    question: "香港國安法在以下哪一天正式頒布實施？",
    choices: [
      ["A", "2020年6月30日"],
      ["B", "2020年7月1日"],
      ["C", "1997年7月1日"],
      ["D", "2021年7月1日"],
    ],
    correctAnswer: "A",
  },
  {
    id: "history",
    routeName: "認識歷史",
    tokenName: "歷史檔案",
    title: "任務二 / 收集歷史檔案",
    prompt: "請根據題目選出正確答案。",
    imageClass: "image-history",
    imageCaption: "資料圖像：歷史時間線、檔案資料或正式歷史視覺",
    question: "中國共產黨在哪一年成立？",
    choices: [
      ["A", "1911年"],
      ["B", "1919年"],
      ["C", "1921年"],
      ["D", "1949年"],
    ],
    correctAnswer: "C",
  },
  {
    id: "hongkong",
    routeName: "連繫香港",
    tokenName: "香港檔案",
    title: "任務三 / 收集香港檔案",
    prompt: "請根據題目選出正確答案。",
    imageClass: "image-hongkong",
    imageCaption: "資料圖像：香港天際線、紫荊花或特區相關城市視覺",
    question: "2026年是香港特別行政區成立多少周年？",
    choices: [
      ["A", "25周年"],
      ["B", "27周年"],
      ["C", "29周年"],
      ["D", "30周年"],
    ],
    correctAnswer: "C",
  },
];

const surveyItems = [
  "特別早會能夠令我加深對近代中國的認識。",
  "特別早會能夠令我對中國共產黨的歷史有更深入的了解。",
  "特別早會能夠令我更了解中國共產黨的貢獻。",
  "總而言之，特別早會能夠令我加深對中國共產黨的認識。",
];

const surveyScores = {
  "非常同意": 4,
  "同意": 3,
  "不同意": 2,
  "非常不同意": 1,
};

const levelOptions = ["中一", "中二", "中三", "中四", "中五"];
const groupOptions = ["A", "B", "C", "D"];
const choiceKeyLabels = {
  A: "一",
  B: "二",
  C: "三",
  D: "四",
};

const state = {
  screen: "entry",
  studentLevel: "",
  classGroup: "",
  studentClass: "",
  studentNo: "",
  stationIndex: 0,
  answers: {},
  survey: {},
  error: "",
  submitting: false,
  completed: false,
};

const app = document.querySelector("#app");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function scoreAnswers() {
  return stations.map((station, index) => {
    const key = `station_${index + 1}`;
    const answer = state.answers[key] || "";
    return {
      stationId: station.id,
      answer,
      correct: answer === station.correctAnswer,
    };
  });
}

function totalScore(scoredStations) {
  return scoredStations.filter((station) => station.correct).length;
}

function surveyValue(choice) {
  return surveyScores[choice];
}

function duplicateKey(studentClass, studentNo) {
  return `${String(studentClass).trim().toUpperCase()}-${String(studentNo).trim()}`;
}

function hasCompleteSurvey() {
  return ["q1", "q2", "q3", "q4"].every((key) => Boolean(state.survey[key]));
}

function buildSubmissionPayload() {
  if (!hasCompleteSurvey()) {
    throw new Error("問卷尚未完成");
  }

  const scored = scoreAnswers();
  return {
    class: state.studentClass.trim(),
    student_no: state.studentNo.trim(),
    duplicate_key: duplicateKey(state.studentClass, state.studentNo),
    station_1_answer: scored[0].answer,
    station_1_correct: scored[0].correct,
    station_2_answer: scored[1].answer,
    station_2_correct: scored[1].correct,
    station_3_answer: scored[2].answer,
    station_3_correct: scored[2].correct,
    total_score: totalScore(scored),
    survey_q1: state.survey.q1,
    survey_q1_score: surveyValue(state.survey.q1),
    survey_q2: state.survey.q2,
    survey_q2_score: surveyValue(state.survey.q2),
    survey_q3: state.survey.q3,
    survey_q3_score: surveyValue(state.survey.q3),
    survey_q4: state.survey.q4,
    survey_q4_score: surveyValue(state.survey.q4),
    user_agent: navigator.userAgent,
  };
}

function routeHtml() {
  return `<div class="route">${stations.map((station, index) => {
    const done = index < state.stationIndex || state.answers[`station_${index + 1}`];
    const active = index === state.stationIndex && state.screen === "station";
    const classes = ["route-item", done ? "done" : "", active ? "active" : ""].filter(Boolean).join(" ");
    return `<div class="${classes}"><strong>${index + 1}</strong><br>${station.routeName}</div>`;
  }).join("")}</div>`;
}

function shell(content) {
  app.innerHTML = `<div class="device-frame"><section class="screen">${content}</section></div>`;
}

function renderEntry() {
  shell(`
    <div class="topline"><span>數碼檔案館</span><span>角色任命</span></div>
    <div class="entry-layout">
      <section class="entry-copy">
        <p class="role-label">你的任務身份</p>
        <h1 class="hero-title entry-title">檔案探索員</h1>
        <p class="subtitle">請確認班別及學號。你將進入三個檔案匣，收集三枚任務線索，最後完成四題必答問卷。</p>
      </section>
      <div class="form-grid">
        <div class="field">
          <label>級別</label>
          <div class="class-picker level-picker" role="radiogroup" aria-label="請選擇級別">
            ${levelOptions.map((item) => {
              const selected = state.studentLevel === item ? " selected" : "";
              return `<button class="class-option${selected}" type="button" role="radio" aria-checked="${state.studentLevel === item}" data-level="${item}">${item}</button>`;
            }).join("")}
          </div>
        </div>
        <div class="field">
          <label>班別</label>
          <div class="class-picker group-picker" role="radiogroup" aria-label="請選擇班別">
            ${groupOptions.map((item) => {
              const selected = state.classGroup === item ? " selected" : "";
              return `<button class="class-option${selected}" type="button" role="radio" aria-checked="${state.classGroup === item}" data-group="${item}">${item}</button>`;
            }).join("")}
          </div>
        </div>
        <div class="field">
          <label for="student-no">學號</label>
          <input id="student-no" inputmode="numeric" autocomplete="off" placeholder="例如：07">
        </div>
        ${state.error ? `<div class="error">${escapeHtml(state.error)}</div>` : ""}
        <button class="primary-button" id="start-button">開始任務</button>
      </div>
    </div>
    <div class="footerline"><span>任務身份</span><span>檔案探索員 / 3 件收集物</span></div>
  `);

  document.querySelector("#student-no").value = state.studentNo;
  document.querySelectorAll("[data-level]").forEach((button) => {
    button.addEventListener("click", () => {
      state.studentNo = document.querySelector("#student-no").value;
      state.studentLevel = button.dataset.level;
      state.studentClass = state.classGroup ? `${state.studentLevel}${state.classGroup}` : "";
      state.error = "";
      renderEntry();
    });
  });
  document.querySelectorAll("[data-group]").forEach((button) => {
    button.addEventListener("click", () => {
      state.studentNo = document.querySelector("#student-no").value;
      state.classGroup = button.dataset.group;
      state.studentClass = state.studentLevel ? `${state.studentLevel}${state.classGroup}` : "";
      state.error = "";
      renderEntry();
    });
  });
  document.querySelector("#start-button").addEventListener("click", () => {
    state.studentNo = document.querySelector("#student-no").value;
    state.studentClass = state.studentLevel && state.classGroup ? `${state.studentLevel}${state.classGroup}` : "";
    if (!state.studentClass || !state.studentNo.trim()) {
      state.error = "請選擇級別、班別並輸入學號。";
      render();
      return;
    }
    state.error = "";
    state.screen = "station";
    render();
  });
}

function renderStation() {
  const station = stations[state.stationIndex];
  const answerKey = `station_${state.stationIndex + 1}`;
  shell(`
    <div class="topline"><span>${station.title}</span><span>${state.stationIndex + 1} / 3</span></div>
    ${routeHtml()}
    <article class="archive-card">
      <div class="image-panel ${station.imageClass}" data-caption="${escapeHtml(station.imageCaption)}"></div>
      <div class="question-panel">
        <div class="station-title">${escapeHtml(station.prompt)}</div>
        <h2 class="question-text">${escapeHtml(station.question)}</h2>
        <div class="choices">
          ${station.choices.map(([key, label]) => {
            const selected = state.answers[answerKey] === key ? " selected" : "";
            return `<button class="choice-button clue-card${selected}" data-answer="${key}"><span class="choice-key">線索${choiceKeyLabels[key]}</span><strong>${escapeHtml(label)}</strong></button>`;
          }).join("")}
        </div>
        ${state.error ? `<div class="error">${escapeHtml(state.error)}</div>` : ""}
        <button class="primary-button" id="next-station">收集${station.tokenName}</button>
      </div>
    </article>
    <div class="footerline"><span>任務線索收集</span><span>完成後會點亮一枚收集章</span></div>
  `);

  document.querySelectorAll("[data-answer]").forEach((button) => {
    button.addEventListener("click", () => {
      state.answers[answerKey] = button.dataset.answer;
      state.error = "";
      render();
    });
  });

  document.querySelector("#next-station").addEventListener("click", () => {
    if (!state.answers[answerKey]) {
      state.error = "請先選擇一個答案。";
      render();
      return;
    }
    state.error = "";
    if (state.stationIndex < stations.length - 1) {
      state.stationIndex += 1;
      render();
      return;
    }
    state.screen = "survey";
    render();
  });
}

function renderSurvey() {
  shell(`
    <div class="topline"><span>必答問卷</span><span>問卷 4 / 4</span></div>
    <div class="feedback-layout survey-layout">
      <section>
        <p class="role-label">必須完成</p>
        <h1 class="hero-title survey-title">四題問卷</h1>
        <p class="subtitle">請完成全部四題問卷。四題均為必答項目，完成後任務資料才會正式提交。</p>
      </section>
      <div class="feedback-stack">
        ${surveyItems.map((item, index) => {
          const questionKey = `q${index + 1}`;
          const selected = state.survey[questionKey] || "";
          return `
            <div class="feedback-card compact-feedback-card">
              <p class="feedback-question">${escapeHtml(item)}</p>
              <div class="survey-grid compact-survey-grid">
                ${Object.keys(surveyScores).map((choice) => {
                  const active = selected === choice ? " selected" : "";
                  return `<button class="choice-button survey-choice${active}" data-survey-key="${questionKey}" data-survey="${choice}" data-choice="${choice}">${choice}</button>`;
                }).join("")}
              </div>
            </div>
          `;
        }).join("")}
        <div class="feedback-actions">
          ${state.error ? `<div class="error">${escapeHtml(state.error)}</div>` : ""}
          <button class="primary-button" id="survey-next">完成問卷並提交</button>
        </div>
      </div>
    </div>
    <div class="footerline"><span>問卷為必填</span><span>四題問卷為必填</span></div>
  `);

  document.querySelectorAll("[data-survey]").forEach((button) => {
    button.addEventListener("click", () => {
      state.survey[button.dataset.surveyKey] = button.dataset.survey;
      state.error = "";
      render();
    });
  });

  document.querySelector("#survey-next").addEventListener("click", () => {
    if (!hasCompleteSurvey()) {
      state.error = "請完成四題問卷後才提交。";
      render();
      return;
    }
    state.error = "";
    submitPayload();
  });
}

async function submitPayload() {
  state.submitting = true;
  state.screen = "submitting";
  render();

  const payload = buildSubmissionPayload();
  if (!APPS_SCRIPT_URL) {
    console.info("預覽提交資料", payload);
    state.completed = true;
    state.screen = "complete";
    state.submitting = false;
    render();
    return;
  }

  try {
    await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
    state.completed = true;
    state.screen = "complete";
    state.submitting = false;
    render();
  } catch (error) {
    state.screen = "survey";
    state.submitting = false;
    state.error = "提交失敗，請檢查網絡後再試。";
    render();
  }
}

function renderSubmitting() {
  shell(`
    <div class="topline"><span>正在提交</span><span>請稍候</span></div>
    <div>
      <h1 class="hero-title">正在提交<br>任務檔案</h1>
      <p class="subtitle">請不要關閉頁面。</p>
    </div>
    <div class="footerline"><span>數碼檔案館</span><span>正在儲存</span></div>
  `);
}

function renderComplete() {
  shell(`
    <div class="topline"><span>已完成</span><span>3 / 3 枚收集章</span></div>
    <div>
      <h1 class="hero-title">任務完成</h1>
      <p class="subtitle">多謝你的參與。你的答案和四題問卷已提交。</p>
    </div>
    <div class="footerline"><span>特別早會</span><span>多謝參與</span></div>
  `);
}

function render() {
  if (state.screen === "entry") renderEntry();
  if (state.screen === "station") renderStation();
  if (state.screen === "survey") renderSurvey();
  if (state.screen === "submitting") renderSubmitting();
  if (state.screen === "complete") renderComplete();
}

window.addEventListener("beforeunload", (event) => {
  if (state.completed || state.screen === "entry") return;
  event.preventDefault();
  event.returnValue = "";
});

render();
