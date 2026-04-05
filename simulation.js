document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.scenario-btn');
    
    // Telemetry Elements
    const distVal = document.getElementById('dist-val');
    const threatVal = document.getElementById('threat-val');
    const ultraStatus = document.getElementById('ultra-status');
    const ultraFreq = document.getElementById('ultra-freq');
    const ultraBar = document.getElementById('ultra-bar');
    const ultraPct = document.getElementById('ultra-pct');
    const globalStatus = document.getElementById('global-alert-status');
    const aiDetectTxt = document.getElementById('ai-detect-txt');
    const headerBadge = document.getElementById('header-badge');
    
    // Analytics
    const velVal = document.getElementById('vel-val');
    const riskVal = document.getElementById('risk-val');
    const hwEmitter = document.getElementById('hw-emitter');
    const terminal = document.getElementById('terminal-output');
    const spectro = document.getElementById('spectro');
    
    // Parent App
    const parentAlert = document.getElementById('parent-alert');
    const parentMsg = document.querySelector('.phone-message');
    
    // Visual Dots / Icons & Bounding Boxes
    const thDog = document.getElementById('th-dog');
    const stDog = document.getElementById('st-dog');
    const mapDog = document.getElementById('map-dog');
    const bbThDog = document.getElementById('bb-th-dog');
    const bbStDog = document.getElementById('bb-st-dog');
    const thWaves = document.getElementById('th-waves');
    
    const dogElements = [thDog, stDog, mapDog, bbThDog, bbStDog];
    
    let distanceInterval;
    let velInterval;
    let spectroInterval;
    let targetVel = 0;
    let currentVel = 0;

    // --- UTILS ---
    
    function logToTerminal(msg, type="INFO") {
        const time = new Date().toISOString().substring(11, 19);
        let color = "#4ade80"; // green
        if(type === "WARN") color = "#facc15"; // yellow
        if(type === "CRIT") color = "#f87171"; // red
        if(type === "ACT") color = "#38bdf8"; // blue
        
        const line = document.createElement('div');
        line.className = 'term-line';
        line.innerHTML = `<span style="color:#94a3b8">[${time}]</span> <strong style="color:${color}">[${type}]</strong> ${msg}`;
        terminal.appendChild(line);
        terminal.scrollTop = terminal.scrollHeight;
        
        // keep only last 20 logs
        while (terminal.children.length > 20) {
            terminal.removeChild(terminal.firstChild);
        }
    }

    function initSpectrograph() {
        for(let i=0; i<30; i++) {
            const bar = document.createElement('div');
            bar.className = 'spectro-bar';
            bar.style.height = '10%';
            spectro.appendChild(bar);
        }
    }

    function startSpectrograph(intensity) {
        clearInterval(spectroInterval);
        const bars = spectro.children;
        spectroInterval = setInterval(() => {
            Array.from(bars).forEach(bar => {
                // intensity representing ultrasonic output
                let h = 5;
                if(intensity === 'low') h = 2 + Math.random() * 6; // Standby flatline
                if(intensity === 'high') h = 40 + Math.random() * 20; // Charging 18kHz
                if(intensity === 'ultra') h = 85 + Math.random() * 15; // Max 25kHz
                
                bar.style.height = h + '%';
                if(intensity === 'ultra') {
                    bar.style.backgroundColor = 'var(--color-action)';
                } else if(intensity === 'high') {
                    bar.style.backgroundColor = '#f59e0b';
                } else {
                    bar.style.backgroundColor = 'var(--text-muted)';
                }
            });
        }, 100);
    }
    
    function startAnalysis() {
        velInterval = setInterval(() => {
            currentVel += (targetVel - currentVel) * 0.2;
            let displayVel = Math.max(0, currentVel + (Math.random() * 0.4 - 0.2)).toFixed(1);
            if (targetVel === 0) displayVel = "0.0"; 
            
            velVal.innerText = displayVel + ' m/s';
            
            let riskPct = 5;
            if(targetVel > 3) riskPct = 92 + Math.round(Math.random() * 6);
            else if(targetVel > 0.5) riskPct = 40 + Math.round(Math.random() * 15);
            else riskPct = 2 + Math.round(Math.random() * 5);

            if(targetVel === 0) { 
                velVal.className = 'safe-text'; 
                riskVal.innerText = 'MINIMAL ' + riskPct + '%'; 
                riskVal.className = 'safe-text';
            }
            else if(targetVel > 3) { 
                velVal.className = 'alert-text'; 
                riskVal.innerText = 'CRITICAL ' + riskPct + '%'; 
                riskVal.className = 'alert-text';
            }
            else { 
                velVal.className = 'action-text'; 
                riskVal.innerText = 'DECREASING ' + riskPct + '%'; 
                riskVal.className = 'action-text';
            }
        }, 500);
    }

    function resetDogPositions() {
        [stDog, mapDog, bbStDog].forEach(el => el.style.left = '90%');
        [thDog, bbThDog].forEach(el => {
            el.style.transform = 'translate(-50%, -50%) scale(0.1)';
            el.style.opacity = '0';
        });
    }
    function moveDogToChild() {
        dogElements.forEach(el => el.classList.remove('hidden'));
        
        // Street and Map view (Side/Top) - Dog stays further back visually (55% vs Child's 30%)
        [stDog, mapDog, bbStDog].forEach(el => el.style.left = '55%');
        
        // Thermal POV view (Approaching)
        [thDog, bbThDog].forEach(el => {
            el.style.opacity = '1';
            el.style.left = '50%';
            el.style.top = '50%';
        });
        thDog.style.transform = 'translate(-50%, -50%) scale(3)';
        bbThDog.style.width = '180px'; bbThDog.style.height = '160px'; bbThDog.style.transform = 'translate(-50%, -50%) scale(1)';
    }
    function moveDogAway() {
        // Street and Map view (Running away)
        [stDog, mapDog, bbStDog].forEach(el => el.style.left = '85%');
        
        // Thermal POV view (Running away)
        [thDog, bbThDog].forEach(el => {
            el.style.left = '80%'; // runs to the right side of the road
            el.style.top = '65%';
        });
        thDog.style.transform = 'translate(-50%, -50%) scale(0.8)';
        bbThDog.style.width = '70px'; bbThDog.style.height = '60px'; bbThDog.style.transform = 'translate(-50%, -50%) scale(1)';
    }

    function animateDistance(start, end, duration) {
        clearInterval(distanceInterval);
        let curr = start;
        const steps = 30;
        const stepTime = duration / steps;
        const diff = (end - start) / steps;
        
        distanceInterval = setInterval(() => {
            curr += diff;
            distVal.innerText = curr.toFixed(1) + ' m';
            if ((diff > 0 && curr >= end) || (diff < 0 && curr <= end)) {
                distVal.innerText = end.toFixed(1) + ' m';
                clearInterval(distanceInterval);
            }
        }, stepTime);
    }

    // --- INIT ---
    initSpectrograph();
    startAnalysis();

    buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            buttons.forEach(b => { b.classList.remove('active'); b.style.background = ''; b.style.borderColor = ''; });
            const scenario = btn.getAttribute('data-scenario');
            btn.classList.add('active');
            
            if(scenario === 'safe') { btn.style.background = 'rgba(16, 185, 129, 0.2)'; btn.style.borderColor = 'var(--color-safe)'; }
            else if(scenario === 'attack') { btn.style.background = 'rgba(239, 68, 68, 0.2)'; btn.style.borderColor = 'var(--color-alert)'; }
            else { btn.style.background = 'rgba(14, 165, 233, 0.2)'; btn.style.borderColor = 'var(--color-action)'; }

            runScenario(scenario);
        });
    });

    function runScenario(sc) {
        clearInterval(distanceInterval);
        
        if (sc === 'safe') {
            logToTerminal("System returning to standby mode...", "INFO");
            logToTerminal("No threats detected. Commute safe.", "INFO");
            
            // TELEMETRY
            distVal.innerText = '-- m';
            threatVal.innerText = 'SAFE'; threatVal.className = 'safe-text';
            globalStatus.innerHTML = '<i class="fa-solid fa-check-circle"></i> System Safe'; globalStatus.style.color = 'var(--color-safe)';
            aiDetectTxt.innerText = 'SAFE';
            aiDetectTxt.style.color = 'var(--color-safe)';
            headerBadge.innerText = 'AI SYSTEM ACTIVE'; headerBadge.style.color = 'var(--color-safe)'; headerBadge.style.borderColor = 'var(--color-safe)'; headerBadge.style.background = 'rgba(16, 185, 129, 0.2)';
            
            // ULTRASONIC
            ultraStatus.innerText = 'STANDBY'; ultraFreq.innerText = '0 kHz'; ultraPct.innerText = '0%';
            ultraBar.style.width = '0%'; ultraBar.style.backgroundColor = 'var(--color-safe)';
            hwEmitter.innerText = 'READY'; hwEmitter.className = 'safe-text';
            
            // VISUALS & ANALYTICS
            parentAlert.classList.remove('show');
            thWaves.classList.add('hidden');
            thWaves.style.borderColor = '#38bdf8';
            dogElements.forEach(el => el.classList.add('hidden'));
            resetDogPositions();
            startSpectrograph('low');
            targetVel = 0;
            
        } else if (sc === 'attack') {
            logToTerminal("Unidentified fast-moving object detected!", "WARN");
            logToTerminal("Pattern matching: CANINE (Confidence 94%).", "WARN");
            logToTerminal("Risk analysis: HOSTILE TRAJECTORY.", "CRIT");
            logToTerminal("Pushing notification to Parent Client...", "CRIT");
            
            // TELEMETRY
            animateDistance(35.0, 8.5, 1000);
            threatVal.innerText = 'CRITICAL RISK'; threatVal.className = 'alert-text';
            globalStatus.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Threat Detected'; globalStatus.style.color = 'var(--color-alert)';
            aiDetectTxt.innerText = 'DANGER';
            aiDetectTxt.style.color = 'var(--color-alert)';
            headerBadge.innerText = 'EMERGENCY OVERRIDE'; headerBadge.style.color = 'var(--color-alert)'; headerBadge.style.borderColor = 'var(--color-alert)'; headerBadge.style.background = 'rgba(239, 68, 68, 0.2)';
            
            // ULTRASONIC
            ultraStatus.innerText = 'AUTO-ARMING'; ultraFreq.innerText = '18 kHz'; ultraPct.innerText = '50%';
            ultraBar.style.width = '50%'; ultraBar.style.backgroundColor = '#f59e0b';
            hwEmitter.innerText = 'CHARGING'; hwEmitter.className = 'alert-text';
            
            // VISUALS & ANALYTICS
            thWaves.classList.remove('hidden');
            thWaves.style.borderColor = '#f59e0b'; // charging up waves 
            moveDogToChild();
            startSpectrograph('high');
            targetVel = 4.8;
            
            // PARENT APP
            parentMsg.innerHTML = '<strong>CRITICAL ALERT!</strong><br>Aggressive stray dog detected approaching your child rapidly.<br>Location locked. Arming defenses.';
            parentAlert.classList.add('show');
            
        } else if (sc === 'ultrasonic') {
            logToTerminal("Safety threshold crossed. Auth granted.", "ACT");
            logToTerminal("Discharging Ultrasonic Emitter at 25kHz...", "ACT");
            setTimeout(() => logToTerminal("Target trajectory reversing. Threat fleeing.", "INFO"), 800);
            
            // TELEMETRY
            animateDistance(8.5, 45.0, 1500); 
            threatVal.innerText = 'INTERVENING...'; threatVal.className = 'action-text';
            globalStatus.innerHTML = '<i class="fa-solid fa-shield-dog"></i> Defense Active'; globalStatus.style.color = 'var(--color-action)';
            aiDetectTxt.innerText = 'NEUTRALIZING THREAT';
            aiDetectTxt.style.color = 'var(--color-action)';
            
            // ULTRASONIC
            ultraStatus.innerText = 'EMITTING HIGH FREQ'; ultraStatus.style.color = 'var(--color-action)';
            ultraFreq.innerText = '25 kHz'; ultraPct.innerText = '100%';
            ultraBar.style.width = '100%'; ultraBar.style.backgroundColor = 'var(--color-action)';
            hwEmitter.innerText = 'DISCHARGING'; hwEmitter.className = 'action-text';
            
            // VISUALS & ANALYTICS
            thWaves.classList.remove('hidden');
            thWaves.style.borderColor = '#38bdf8'; // full blast waves
            moveDogAway();
            startSpectrograph('ultra');
            targetVel = 2.1; // fleeing slowly
            
            // PARENT APP
            parentMsg.innerHTML = '<strong>SYSTEM ACTUATED!</strong><br>Ultrasonic deterrence fired at maximum intensity (25kHz).<br>Threat successfully retreating.';
        }
    }
    
    // START
    setTimeout(() => {
        logToTerminal("Diagnostic complete. All systems nominal.", "INFO");
        runScenario('safe');
    }, 500);
});
