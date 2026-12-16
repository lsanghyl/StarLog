import { plansAPI, recordsAPI } from "./api.js";

const $ = id => document.getElementById(id);

const constellations = {
    Ari: "양자리",
    Tau: "황소자리",
    Gem: "쌍둥이자리",
    Cnc: "게자리",
    Leo: "사자자리",
    Vir: "처녀자리",
    Lib: "천칭자리",
    Sco: "전갈자리",
    Sgr: "궁수자리",
    Cap: "염소자리",
    Aqr: "물병자리",
    Psc: "물고기자리"
};

const statusNames = {
    PLANNED: "관측 예정",
    COMPLETED: "관측 완료",
    CANCELLED: "관측 취소"
};

let editingPlanId = null;
let recordMode = null;
let recordTargetId = null;
let sessionVersion = 0;
let active = false;

function localDateTime(value = new Date()) {
    const date = new Date(value);

    const local = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 16);
}

function formatDate(value) {
    return new Date(value).toLocaleString("ko-KR");
}

function exploreConstellation(id) {
    const skyButton = document.querySelector(
        "#modePanel button:first-child"
    );

    if (skyButton) {
        skyButton.click();
    }

    window.dispatchEvent(
        new CustomEvent(
            "starlog:focus-constellation",
            {
                detail: { id }
            }
        )
    );
}

function message(text, error = false) {
    const element = $("observationMessage");

    element.textContent = text;
    element.hidden = !text;
    element.classList.toggle("error", error);
}

function createElement(tag, text, className) {
    const element = document.createElement(tag);

    if (text !== undefined) {
        element.textContent = text;
    }

    if (className) {
        element.className = className;
    }

    return element;
}

function actionButton(text, callback, className = "") {
    const button = createElement("button", text, className);

    button.type = "button";

    button.addEventListener("click", async () => {
        button.disabled = true;

        try {
            await callback();
        } catch (error) {
            if (active) message(error.message, true);
        } finally {
            button.disabled = false;
        }
    });

    return button;
}

function resetPlanForm() {
    editingPlanId = null;

    $("planForm").reset();
    $("planDate").value = localDateTime();

    $("planFormTitle").textContent = "새 관측 계획";
    $("planSubmit").textContent = "관측 계획 등록";
    $("planEditCancel").hidden = true;
}

function editPlan(plan) {
    editingPlanId = plan.id;

    $("planConstellation").value = plan.constellation_id;
    $("planDate").value = localDateTime(plan.planned_at);
    $("planLocation").value = plan.location;
    $("planMemo").value = plan.memo;

    $("planFormTitle").textContent = "관측 계획 수정";
    $("planSubmit").textContent = "수정 저장";
    $("planEditCancel").hidden = false;

    $("planForm").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function openRecordForm(mode, target) {
    recordMode = mode;
    recordTargetId = target.id;

    $("recordForm").reset();

    $("recordFormTitle").textContent =
        mode === "complete"
            ? "관측 완료 및 기록 작성"
            : "관측 기록 수정";

    $("recordDate").value = localDateTime(
        target.observed_at || new Date()
    );

    $("recordWeather").value = target.weather || "";
    $("recordVisibility").value = target.visibility || 3;
    $("recordNotes").value = target.notes || "";

    $("recordFormSection").hidden = false;

    $("recordFormSection").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function closeRecordForm() {
    recordMode = null;
    recordTargetId = null;

    $("recordForm").reset();
    $("recordFormSection").hidden = true;
}

function renderPlans(plans) {
    const list = $("planList");

    list.replaceChildren();

    $("planCount").textContent = `${plans.length}개`;

    if (!plans.length) {
        list.append(
            createElement(
                "p",
                "등록된 관측 계획이 없습니다.",
                "empty-state"
            )
        );

        return;
    }

    for (const plan of plans) {
        const card = createElement(
            "article",
            undefined,
            "observation-card"
        );

        const header = createElement(
            "div",
            undefined,
            "card-heading"
        );

        header.append(
            createElement(
                "strong",
                constellations[plan.constellation_id]
            ),
            createElement(
                "span",
                statusNames[plan.status],
                `status-badge ${plan.status.toLowerCase()}`
            )
        );

        card.append(
            header,
            createElement(
                "p",
                formatDate(plan.planned_at)
            ),
            createElement(
                "p",
                `장소 · ${plan.location}`
            )
        );

        if (plan.memo) {
            card.append(
                createElement("p", plan.memo, "card-memo")
            );
        }

        const actions = createElement(
            "div",
            undefined,
            "card-actions"
        );

        actions.append(
            actionButton(
                "별자리 탐색",
                () => exploreConstellation(plan.constellation_id),
                "explore-button"
            )
        );

        if (plan.status === "PLANNED") {
            actions.append(
                actionButton("수정", () => editPlan(plan)),

                actionButton(
                    "관측 완료",
                    () => openRecordForm("complete", plan)
                ),

                actionButton("취소", async () => {
                    if (!confirm("관측을 취소하시겠습니까?")) {
                        return;
                    }

                    await plansAPI.cancel(plan.id);
                    await refreshDashboard();

                    message("관측이 취소되었습니다.");
                })
            );
        }

        actions.append(
            actionButton("삭제", async () => {
                const confirmed = confirm(
                    "관측 계획과 연결된 기록을 삭제하시겠습니까?"
                );

                if (!confirmed) return;

                await plansAPI.remove(plan.id);

                if (editingPlanId === plan.id) {
                    resetPlanForm();
                }

                closeRecordForm();
                await refreshDashboard();

                message("관측 계획이 삭제되었습니다.");
            }, "danger-button")
        );

        card.append(actions);
        list.append(card);
    }
}

function renderRecords(records) {
    const list = $("recordList");

    list.replaceChildren();

    $("recordCount").textContent = `${records.length}개`;

    if (!records.length) {
        list.append(
            createElement(
                "p",
                "작성된 관측 기록이 없습니다.",
                "empty-state"
            )
        );

        return;
    }

    for (const record of records) {
        const card = createElement(
            "article",
            undefined,
            "observation-card"
        );

        card.append(
            createElement(
                "strong",
                constellations[record.constellation_id]
            ),

            createElement(
                "p",
                formatDate(record.observed_at)
            ),

            createElement(
                "p",
                `장소 · ${record.location}`
            ),

            createElement(
                "p",
                `날씨 · ${record.weather || "미입력"}`
            ),

            createElement(
                "p",
                "★".repeat(record.visibility) +
                "☆".repeat(5 - record.visibility),
                "visibility-stars"
            ),

            createElement(
                "p",
                record.notes || "작성된 소감이 없습니다.",
                "card-memo"
            ),

            actionButton(
                "별자리 탐색",
                () => exploreConstellation(record.constellation_id),
                "explore-button"
            ),

            actionButton(
                "기록 수정",
                () => openRecordForm("edit", record)
            )
        );

        list.append(card);
    }
}

export async function refreshDashboard() {
    if (!active) return;

    const version = sessionVersion;

    const status = $("planFilter").value;

    const filters = status ? { status } : {};

    const [plans, records] = await Promise.all([
        plansAPI.list(filters),
        recordsAPI.list()
    ]);

    if (!active || version !== sessionVersion) return;

    renderPlans(plans.plans);
    renderRecords(records.records);
}

export function clearDashboard() {
    active = false;
    sessionVersion++;

    $("planList").replaceChildren();
    $("recordList").replaceChildren();

    $("planCount").textContent = "0개";
    $("recordCount").textContent = "0개";
    $("planFilter").value = "";

    resetPlanForm();
    $("planConstellation").addEventListener("change", () => {
        exploreConstellation(
            $("planConstellation").value
        );
    });
    closeRecordForm();
}

export async function activateDashboard() {
    active = true;
    sessionVersion++;

    await refreshDashboard();
}

export function selectObservationTarget(id) {
    if (constellations[id] && editingPlanId === null) {
        $("planConstellation").value = id;
    }
}

export function initDashboard() {
    $("observationContent").innerHTML = `
        <section class="dashboard-block">
            <h3 id="planFormTitle">새 관측 계획</h3>

            <form id="planForm">
                <label>관측 대상
                    <select id="planConstellation" required>
                        ${Object.entries(constellations)
                            .map(([id, name]) =>
                                `<option value="${id}">${name}</option>`
                            ).join("")}
                    </select>
                </label>

                <label>관측 예정 일시
                    <input id="planDate"
                        type="datetime-local" required>
                </label>

                <label>관측 장소
                    <input id="planLocation"
                        maxlength="200"
                        placeholder="예: 전주 천문대"
                        required>
                </label>

                <label>메모
                    <textarea id="planMemo"
                        rows="3"
                        maxlength="2000"
                        placeholder="관측 계획을 작성하세요.">
                    </textarea>
                </label>

                <button id="planSubmit"
                    class="primary-button" type="submit">
                    관측 계획 등록
                </button>

                <button id="planEditCancel"
                    type="button" hidden>
                    수정 취소
                </button>
            </form>
        </section>

        <section class="dashboard-block">
            <div class="section-heading">
                <h3>나의 관측 계획</h3>
                <span id="planCount">0개</span>
            </div>

            <select id="planFilter">
                <option value="">전체 상태</option>
                <option value="PLANNED">관측 예정</option>
                <option value="COMPLETED">관측 완료</option>
                <option value="CANCELLED">관측 취소</option>
            </select>

            <div id="planList" class="observation-list"></div>
        </section>

        <section id="recordFormSection"
            class="dashboard-block" hidden>

            <h3 id="recordFormTitle">관측 기록 작성</h3>

            <form id="recordForm">
                <label>실제 관측 일시
                    <input id="recordDate"
                        type="datetime-local" required>
                </label>

                <label>날씨
                    <input id="recordWeather"
                        maxlength="100"
                        placeholder="맑음, 흐림 등">
                </label>

                <label>관측 가시성
                    <select id="recordVisibility">
                        <option value="1">1점 · 매우 나쁨</option>
                        <option value="2">2점 · 나쁨</option>
                        <option value="3">3점 · 보통</option>
                        <option value="4">4점 · 좋음</option>
                        <option value="5">5점 · 매우 좋음</option>
                    </select>
                </label>

                <label>관측 결과 및 소감
                    <textarea id="recordNotes"
                        rows="4"
                        maxlength="5000"></textarea>
                </label>

                <button class="primary-button" type="submit">
                    관측 기록 저장
                </button>

                <button id="recordFormCancel" type="button">
                    작성 취소
                </button>
            </form>
        </section>

        <section class="dashboard-block">
            <div class="section-heading">
                <h3>나의 관측 기록</h3>
                <span id="recordCount">0개</span>
            </div>

            <div id="recordList" class="observation-list"></div>
        </section>
    `;

    resetPlanForm();

    $("planConstellation").addEventListener("change", () => {
        exploreConstellation(
            $("planConstellation").value
        );
    });

    $("planForm").addEventListener("submit", async event => {
        event.preventDefault();

        const button = $("planSubmit");
        button.disabled = true;

        try {
            const data = {
                constellation_id: $("planConstellation").value,
                planned_at: new Date(
                    $("planDate").value
                ).toISOString(),
                location: $("planLocation").value,
                memo: $("planMemo").value
            };

            const editing = editingPlanId !== null;

            if (editing) {
                await plansAPI.update(editingPlanId, data);
            } else {
                await plansAPI.create(data);
            }

            resetPlanForm();

            $("planFilter").value = "";

            await refreshDashboard();

            message(
                editing
                    ? "관측 계획이 수정되었습니다."
                    : "관측 계획이 등록되었습니다."
            );

        } catch (error) {
            if (active) message(error.message, true);
        } finally {
            button.disabled = false;
        }
    });

    $("planEditCancel").addEventListener(
        "click",
        resetPlanForm
    );

    $("planFilter").addEventListener("change", async () => {
        try {
            await refreshDashboard();
        } catch (error) {
            if (active) message(error.message, true);
        }
    });

    $("recordFormCancel").addEventListener(
        "click",
        closeRecordForm
    );

    $("recordForm").addEventListener("submit", async event => {
        event.preventDefault();

        const button = event.currentTarget.querySelector(
            'button[type="submit"]'
        );

        button.disabled = true;

        try {
            const data = {
                observed_at: new Date(
                    $("recordDate").value
                ).toISOString(),

                weather: $("recordWeather").value,

                visibility: Number(
                    $("recordVisibility").value
                ),

                notes: $("recordNotes").value
            };

            if (recordMode === "complete") {
                await plansAPI.complete(recordTargetId, data);
            } else if (recordMode === "edit") {
                await recordsAPI.update(recordTargetId, data);
            }

            closeRecordForm();

            await refreshDashboard();

            message("관측 기록이 저장되었습니다.");

        } catch (error) {
            if (active) message(error.message, true);
        } finally {
            button.disabled = false;
        }
    });
}