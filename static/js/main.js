// MindPulse - Refract Interactive Survey & ML Inference

document.addEventListener('DOMContentLoaded', () => {
    let currentStep = 1;
    const totalSteps = 3;
    let userName = 'Friend';
    let userAge = 20;
    let radarChartInstance = null;

    const welcomeScreen = document.getElementById('welcome-screen');
    const surveyScreen = document.getElementById('survey-screen');
    const resultsScreen = document.getElementById('results-screen');
    const loadingOverlay = document.getElementById('loading-overlay');
    const registrationForm = document.getElementById('registration-form');
    const surveyForm = document.getElementById('survey-form');
    const userNameInput = document.getElementById('user_name');
    const regAgeInput = document.getElementById('reg_age');
    const nameHelp = document.getElementById('name-help');
    const ageHelp = document.getElementById('age-help');
    const displayUserName = document.getElementById('display-user-name');
    const resUserName = document.getElementById('res-user-name');
    const progressFill = document.getElementById('progress-fill');
    const userAvatar = document.getElementById('user-avatar');
    const stepPills = document.querySelectorAll('.step-pill');
    const navStartBtn = document.getElementById('nav-start-btn');
    const rhythmStartBtn = document.getElementById('rhythm-start-btn');

    // Read resolved CSS tokens for canvas & Chart.js
    const styles = getComputedStyle(document.documentElement);
    const accentColor = styles.getPropertyValue('--color-accent').trim() || '#286f9e';
    const inkColor = styles.getPropertyValue('--color-ink').trim() || '#192a3d';
    const mutedColor = styles.getPropertyValue('--color-muted').trim() || '#58697a';
    const ruleColor = styles.getPropertyValue('--color-rule').trim() || '#dce3ea';

    // ─── Refract Water Caustics Canvas ───
    function initCausticsCanvas() {
        const canvas = document.getElementById('caustics-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let rafId = null;
        let isVisible = true;
        let phase = 0;

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const rect = canvas.getBoundingClientRect();
            canvas.width = Math.max(1, Math.floor(rect.width * dpr));
            canvas.height = Math.max(1, Math.floor(rect.height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function drawFrame(t) {
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            if (!w || !h) return;

            // Sunlit aqua shade base
            const baseGrad = ctx.createLinearGradient(0, 0, w, h);
            baseGrad.addColorStop(0, 'rgba(205, 232, 240, 0.42)');
            baseGrad.addColorStop(0.55, 'rgba(176, 219, 234, 0.56)');
            baseGrad.addColorStop(1, 'rgba(155, 208, 228, 0.64)');
            ctx.clearRect(0, 0, w, h);
            ctx.fillStyle = baseGrad;
            ctx.fillRect(0, 0, w, h);

            // Subtle sunlit pool tiles
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
            ctx.lineWidth = 1;
            const tile = 54;
            for (let x = 0; x < w; x += tile) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x - 16, h);
                ctx.stroke();
            }
            for (let y = 0; y < h; y += tile) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y + 12);
                ctx.stroke();
            }

            // Caustic light filaments
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const layers = 5;
            for (let l = 0; l < layers; l++) {
                const amp = 22 + l * 6;
                const freq = 0.011 + l * 0.0024;
                const speed = t * (0.45 + l * 0.12);

                ctx.beginPath();
                for (let y = -20; y <= h + 20; y += 16) {
                    const xBase = w * (0.2 + l * 0.17);
                    const xOff = Math.sin(y * freq + speed + l) * amp + Math.cos(y * 0.019 - speed * 0.7) * (amp * 0.65);
                    if (y === -20) ctx.moveTo(xBase + xOff, y);
                    else ctx.lineTo(xBase + xOff, y);
                }
                ctx.strokeStyle = l % 2 === 0 ? 'rgba(255, 255, 255, 0.28)' : 'rgba(235, 250, 255, 0.22)';
                ctx.lineWidth = 8 + l * 2;
                ctx.lineCap = 'round';
                ctx.stroke();

                ctx.beginPath();
                for (let x = -20; x <= w + 20; x += 18) {
                    const yBase = h * (0.16 + l * 0.18);
                    const yOff = Math.cos(x * freq - speed * 0.8 + l * 1.4) * (amp * 0.8) + Math.sin(x * 0.016 + speed) * (amp * 0.5);
                    if (x === -20) ctx.moveTo(x, yBase + yOff);
                    else ctx.lineTo(x, yBase + yOff);
                }
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
                ctx.lineWidth = 5;
                ctx.stroke();
            }
            ctx.restore();
        }

        function tick() {
            if (!isVisible || reducedMotion) return;
            phase += 0.008;
            drawFrame(phase);
            rafId = window.requestAnimationFrame(tick);
        }

        resize();
        drawFrame(0.6);

        window.addEventListener('resize', () => {
            resize();
            if (reducedMotion || !isVisible) drawFrame(phase || 0.6);
        });

        if (!reducedMotion && 'IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                isVisible = entries[0]?.isIntersecting ?? true;
                if (isVisible && !rafId) {
                    rafId = window.requestAnimationFrame(tick);
                } else if (!isVisible && rafId) {
                    window.cancelAnimationFrame(rafId);
                    rafId = null;
                }
            }, { threshold: 0.05 });
            observer.observe(canvas);
        } else if (!reducedMotion) {
            rafId = window.requestAnimationFrame(tick);
        }
    }
    initCausticsCanvas();

    // ─── Scroll Helpers for Nav & Rhythm CTA ───
    function focusOnboarding() {
        if (welcomeScreen.classList.contains('hidden-screen')) {
            switchScreen(surveyScreen.classList.contains('active-screen') ? surveyScreen : resultsScreen, welcomeScreen);
        }
        if (userNameInput) {
            userNameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => userNameInput.focus({ preventScroll: true }), 250);
        }
    }

    if (navStartBtn) navStartBtn.addEventListener('click', focusOnboarding);
    if (rhythmStartBtn) rhythmStartBtn.addEventListener('click', focusOnboarding);

    // ─── Range Slider Sync ───
    const sliders = [
        { id: 'Avg_Daily_Usage_Hours', valId: 'usage_val', decimals: 1 },
        { id: 'Study_Hours', valId: 'study_val', decimals: 1 },
        { id: 'Physical_Activity_Hours', valId: 'activity_val', decimals: 1 },
        { id: 'Sleep_Hours_Per_Night', valId: 'sleep_val', decimals: 1 }
    ];

    function paintSliderTrack(slider) {
        const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
        slider.style.background = `linear-gradient(90deg, ${accentColor} ${pct}%, ${ruleColor} ${pct}%)`;
    }

    sliders.forEach(({ id, valId, decimals }) => {
        const slider = document.getElementById(id);
        const display = document.getElementById(valId);
        if (slider && display) {
            slider.addEventListener('input', (e) => {
                display.textContent = parseFloat(e.target.value).toFixed(decimals);
                paintSliderTrack(e.target);
                updateTimeBudget();
            });
            paintSliderTrack(slider);
        }
    });

    // ─── 24-Hour Time Budget Calculator ───
    function updateTimeBudget() {
        const social = parseFloat(document.getElementById('Avg_Daily_Usage_Hours')?.value || 4);
        const sleep = parseFloat(document.getElementById('Sleep_Hours_Per_Night')?.value || 7);
        const study = parseFloat(document.getElementById('Study_Hours')?.value || 4.5);
        const activity = parseFloat(document.getElementById('Physical_Activity_Hours')?.value || 1.5);

        const used = social + sleep + study + activity;
        const free = Math.max(0, 24 - used);
        const isOverflow = used > 24;

        const toPercent = (val) => ((val / 24) * 100).toFixed(2) + '%';

        const tbSocial = document.getElementById('tb-social');
        const tbSleep = document.getElementById('tb-sleep');
        const tbStudy = document.getElementById('tb-study');
        const tbActivity = document.getElementById('tb-activity');
        const tbFree = document.getElementById('tb-free');

        if (tbSocial) tbSocial.style.width = toPercent(social);
        if (tbSleep) tbSleep.style.width = toPercent(sleep);
        if (tbStudy) tbStudy.style.width = toPercent(study);
        if (tbActivity) tbActivity.style.width = toPercent(activity);
        if (tbFree) tbFree.style.width = isOverflow ? '0%' : toPercent(free);

        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = val.toFixed(1) + 'h';
        };
        setVal('tb-social-val', social);
        setVal('tb-sleep-val', sleep);
        setVal('tb-study-val', study);
        setVal('tb-activity-val', activity);
        setVal('tb-free-val', free);

        const remainEl = document.getElementById('time-remaining');
        if (remainEl) {
            if (isOverflow) {
                remainEl.innerHTML = `Overflow: <strong>-${(used - 24).toFixed(1)} h</strong>`;
                remainEl.classList.add('overflow');
            } else {
                remainEl.innerHTML = `Daily work / free: <strong>${free.toFixed(1)} h</strong>`;
                remainEl.classList.remove('overflow');
            }
        }

        const warningEl = document.getElementById('time-warning');
        if (warningEl) {
            warningEl.classList.toggle('hidden', !isOverflow);
        }

        const submitBtn = document.querySelector('.submit-btn');
        if (submitBtn) {
            submitBtn.disabled = isOverflow;
            submitBtn.setAttribute('aria-disabled', String(isOverflow));
        }
    }
    updateTimeBudget();

    // ─── Inline Validation Helpers ───
    function validateOnboardingField(input, helpEl, msg) {
        if (!input || !helpEl) return true;
        const ok = input.checkValidity() && input.value.trim() !== '';
        input.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok) {
            input.setAttribute('aria-describedby', helpEl.id);
            helpEl.textContent = msg;
            helpEl.dataset.state = 'error';
            return false;
        }
        helpEl.textContent = '';
        delete helpEl.dataset.state;
        return true;
    }

    if (userNameInput) {
        userNameInput.addEventListener('blur', () => {
            validateOnboardingField(userNameInput, nameHelp, 'Enter your name to personalize the score.');
        });
        userNameInput.addEventListener('input', () => {
            if (userNameInput.getAttribute('aria-invalid') === 'true') {
                validateOnboardingField(userNameInput, nameHelp, 'Enter your name to personalize the score.');
            }
        });
    }

    if (regAgeInput) {
        regAgeInput.addEventListener('blur', () => {
            validateOnboardingField(regAgeInput, ageHelp, 'Enter an age between 12 and 100.');
        });
        regAgeInput.addEventListener('input', () => {
            if (regAgeInput.getAttribute('aria-invalid') === 'true') {
                validateOnboardingField(regAgeInput, ageHelp, 'Enter an age between 12 and 100.');
            }
        });
    }

    // ─── 1. REGISTRATION FORM ───
    if (registrationForm) {
        registrationForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameOk = validateOnboardingField(userNameInput, nameHelp, 'Enter your name to personalize the score.');
            const ageOk = validateOnboardingField(regAgeInput, ageHelp, 'Enter an age between 12 and 100.');

            if (!nameOk) { userNameInput.focus(); return; }
            if (!ageOk) { regAgeInput.focus(); return; }

            userName = userNameInput.value.trim() || 'Friend';
            userAge = parseInt(regAgeInput.value, 10) || 20;

            if (displayUserName) displayUserName.textContent = userName;
            if (resUserName) resUserName.textContent = userName;
            if (userAvatar) userAvatar.textContent = userName.charAt(0).toUpperCase();

            switchScreen(welcomeScreen, surveyScreen);
            updateStepDisplay(1);
        });
    }

    // ─── 2. STEP NAVIGATION ───
    document.querySelectorAll('.next-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (validateCurrentStep(currentStep) && currentStep < totalSteps) {
                currentStep++;
                updateStepDisplay(currentStep);
            }
        });
    });

    document.querySelectorAll('.back-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            if (currentStep > 1) {
                currentStep--;
                updateStepDisplay(currentStep);
            }
        });
    });

    function updateStepDisplay(step) {
        currentStep = step;

        document.querySelectorAll('.survey-step').forEach(st => {
            const num = parseInt(st.getAttribute('data-step'), 10);
            st.classList.toggle('active-step', num === currentStep);
        });

        const pct = Math.round((currentStep / totalSteps) * 100);
        if (progressFill) progressFill.style.width = `${pct}%`;

        stepPills.forEach(pill => {
            const pillNum = parseInt(pill.getAttribute('data-pill'), 10);
            pill.classList.remove('active', 'completed');
            if (pillNum === currentStep) pill.classList.add('active');
            else if (pillNum < currentStep) pill.classList.add('completed');
        });
    }

    function validateCurrentStep(step) {
        const el = document.querySelector(`.survey-step[data-step="${step}"]`);
        if (!el) return true;
        const inputs = el.querySelectorAll('input[required], select[required]');
        for (const input of inputs) {
            if (!input.checkValidity()) {
                input.reportValidity();
                return false;
            }
        }
        return true;
    }

    // ─── SVG Icon Mapping for Recommendations (Single Stroke Set) ───
    function getTipSvg(iconName) {
        const paths = {
            'fa-mobile-screen-button': '<rect x="7" y="2" width="10" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',
            'fa-check-circle': '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>',
            'fa-bell-slash': '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/><line x1="2" y1="2" x2="22" y2="22"/>',
            'fa-bed': '<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>',
            'fa-moon': '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
            'fa-person-walking': '<circle cx="13" cy="5" r="2"/><path d="m10 17-2 5"/><path d="m14 17 3 5"/><path d="m9 11 4-2 3 4"/><path d="M13 9v8"/>',
            'fa-heart-pulse': '<path d="M3 12h4l2.5-6 4 12 2.5-6H21"/>',
            'fa-award': '<circle cx="12" cy="9" r="6"/><path d="M9 14.5 7 22l5-3 5 3-2-7.5"/>'
        };
        const d = paths[iconName] || paths['fa-check-circle'];
        return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    }

    // ─── 3. SURVEY SUBMIT & ML API CALL ───
    if (surveyForm) {
        surveyForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!validateCurrentStep(currentStep)) return;

            const submitBtn = surveyForm.querySelector('.submit-btn');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.setAttribute('aria-busy', 'true');
            }
            loadingOverlay.classList.remove('hidden');

            const payload = {
                name: userName,
                Age: userAge,
                Gender: document.getElementById('Gender').value,
                Country: document.getElementById('Country').value,
                Academic_Level: document.getElementById('Academic_Level').value,
                Most_Used_Platform: document.getElementById('Most_Used_Platform').value,
                Purpose_Of_Use: document.getElementById('Purpose_Of_Use').value,
                Avg_Daily_Usage_Hours: parseFloat(document.getElementById('Avg_Daily_Usage_Hours').value),
                Daily_Unlocks: parseInt(document.getElementById('Daily_Unlocks').value, 10),
                Study_Hours: parseFloat(document.getElementById('Study_Hours').value),
                Physical_Activity_Hours: parseFloat(document.getElementById('Physical_Activity_Hours').value),
                Sleep_Hours_Per_Night: parseFloat(document.getElementById('Sleep_Hours_Per_Night').value),
                Stress_Level: document.getElementById('Stress_Level').value
            };

            try {
                const response = await fetch('/api/predict', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                const result = await response.json();

                if (response.ok && result.success) {
                    renderDashboardResults(result);
                } else {
                    alert(`Unable to analyze responses: ${result.error || 'Please verify your inputs and try again.'}`);
                }
            } catch (err) {
                console.error('API error:', err);
                alert('Network error connecting to the ML backend server. Please try again.');
            } finally {
                loadingOverlay.classList.add('hidden');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.removeAttribute('aria-busy');
                }
            }
        });
    }

    // ─── 4. RENDER DASHBOARD ───
    function renderDashboardResults(result) {
        const data = result.data;

        switchScreen(surveyScreen, resultsScreen);

        const modelNameEl = document.getElementById('model-display-name');
        const modelTypeEl = document.getElementById('model-display-type');
        if (modelNameEl && result.model_name) modelNameEl.textContent = result.model_name;
        if (modelTypeEl && result.model_type) modelTypeEl.textContent = result.model_type;

        const scoreNumEl = document.getElementById('score-display-num');
        const targetScore = data.score;
        animateNumber(scoreNumEl, 0, targetScore, 1100);

        const circle = document.getElementById('score-progress-circle');
        if (circle) {
            const circumference = 2 * Math.PI * 50;
            const offset = circumference - (targetScore / 10.0) * circumference;
            circle.style.strokeDasharray = `${circumference}`;
            if (data.status_color) circle.style.stroke = data.status_color;
            requestAnimationFrame(() => {
                circle.style.strokeDashoffset = `${offset}`;
            });
        }

        const badgeEl = document.getElementById('status-badge');
        if (badgeEl) {
            badgeEl.textContent = data.badge_text;
            badgeEl.style.backgroundColor = `${data.status_color}14`;
            badgeEl.style.color = data.status_color;
            badgeEl.style.borderColor = `${data.status_color}45`;
        }

        const summaryEl = document.getElementById('summary-text');
        if (summaryEl) summaryEl.textContent = data.summary;

        const tipsGrid = document.getElementById('recommendations-grid');
        if (tipsGrid) {
            tipsGrid.innerHTML = '';
            data.tips.forEach((tip) => {
                const card = document.createElement('div');
                card.className = 'tip-card';
                card.innerHTML = `
                    <div class="tip-icon">${getTipSvg(tip.icon)}</div>
                    <div class="tip-content">
                        <h4></h4>
                        <p></p>
                    </div>
                `;
                card.querySelector('h4').textContent = tip.title;
                card.querySelector('p').textContent = tip.desc;
                tipsGrid.appendChild(card);
            });
        }

        renderRadarChart(data.sub_scores);
    }

    function animateNumber(element, start, end, duration) {
        if (!element) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            element.textContent = end.toFixed(1);
            return;
        }
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            element.textContent = (eased * (end - start) + start).toFixed(1);
            if (progress < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
    }

    function renderRadarChart(subScores) {
        const ctx = document.getElementById('wellnessRadarChart');
        if (!ctx) return;
        if (radarChartInstance) radarChartInstance.destroy();

        radarChartInstance = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: ['Sleep Health', 'Digital Balance', 'Physical Vitality', 'Stress Resilience'],
                datasets: [{
                    label: 'Score (%)',
                    data: [
                        subScores.sleep_health || 50,
                        subScores.digital_detox || 50,
                        subScores.physical_vitality || 50,
                        subScores.stress_resilience || 50
                    ],
                    backgroundColor: 'rgba(40, 111, 158, 0.14)',
                    borderColor: accentColor,
                    borderWidth: 2,
                    pointBackgroundColor: accentColor,
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        angleLines: { color: ruleColor },
                        grid: { color: ruleColor, lineWidth: 1 },
                        pointLabels: {
                            color: inkColor,
                            font: { family: 'Funnel Sans, sans-serif', size: 12, weight: '500' }
                        },
                        ticks: {
                            color: mutedColor,
                            backdropColor: 'transparent',
                            stepSize: 20,
                            font: { family: 'Funnel Sans, sans-serif', size: 10 }
                        },
                        suggestedMin: 0,
                        suggestedMax: 100
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: inkColor,
                        titleFont: { family: 'Funnel Sans, sans-serif', weight: '500' },
                        bodyFont: { family: 'Funnel Sans, sans-serif' },
                        cornerRadius: 8,
                        padding: 10
                    }
                },
                animation: {
                    duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700,
                    easing: 'easeOutQuart'
                }
            }
        });
    }

    // ─── 5. RETAKE ───
    const retakeBtn = document.getElementById('retake-btn');
    if (retakeBtn) {
        retakeBtn.addEventListener('click', () => {
            switchScreen(resultsScreen, welcomeScreen);
            if (surveyForm) surveyForm.reset();
            currentStep = 1;
            sliders.forEach(({ id, valId, decimals }) => {
                const slider = document.getElementById(id);
                const display = document.getElementById(valId);
                if (slider) {
                    if (display) display.textContent = parseFloat(slider.value).toFixed(decimals);
                    paintSliderTrack(slider);
                }
            });
            updateTimeBudget();
        });
    }

    function switchScreen(from, to) {
        from.classList.remove('active-screen');
        from.classList.add('hidden-screen');
        to.classList.remove('hidden-screen');
        to.classList.add('active-screen');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});
