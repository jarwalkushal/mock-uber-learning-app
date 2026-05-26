/* ==========================================================================
   APP STATE & CONFIGURATION
   ========================================================================== */
const AppState = {
    mode: 'guided', // 'guided' or 'solo'
    currentScreen: 'screen-welcome',
    selectedDestination: '',
    selectedRide: 'auto',
    selectedPrice: '₹50',
    selectedPaymentMethod: 'cash', // 'cash', 'wallet', 'credit', 'debit'
    currentStepIndex: 0,
    hasCalledDriver: false,
    ratingSelected: 0,
    pastRides: [
        {
            date: "Yesterday, 04:15 PM",
            pickup: "Main Local Market",
            destination: "City General Hospital",
            rideType: "auto",
            vehicle: "Green Auto Rickshaw",
            price: "₹50",
            rating: 5
        },
        {
            date: "23 May 2026, 11:30 AM",
            pickup: "Central Train Station",
            destination: "Main Local Market",
            rideType: "budget",
            vehicle: "White Maruti Swift (UberGo)",
            price: "₹90",
            rating: 4
        }
    ],
    walletBalance: 250,
    walletTransactions: [
        {
            title: "Pre-loaded Sandbox Balance",
            date: "25 May 2026, 10:00 AM",
            amount: "+ ₹250.00",
            type: "plus"
        }
    ],
    
    // Guided step-by-step checklist
    guidedSteps: [
        {
            element: null, // Welcome screen, handled specially
            text: "Welcome to Uber Trainer! I am Sathi, your digital guide. Tap 'Guided Walkthrough' to start learning how to book a taxi step-by-step.",
            actionText: "Understood!"
        },
        {
            element: "#trigger-search",
            text: "Step 1: Let's start! Tap on the glowing 'Where to?' box to tell the app where you want to go.",
            actionText: "Show Me"
        },
        {
            element: ".result-row[data-destination='City General Hospital']",
            text: "Step 2: Excellent! First-time users often find typing hard. For this practice, tap the first option: 'City General Hospital'.",
            actionText: "Got It"
        },
        {
            element: ".ride-card[data-ride-type='auto']",
            text: "Step 3: Great job! Now you see different vehicles. The 'Auto Rickshaw' is active and cheapest (₹50). Tap on it to select.",
            actionText: "Next Step"
        },
        {
            element: "#btn-confirm-ride",
            text: "Step 4: Now, tap the big black 'CONFIRM RIDE BOOKING' button to book your ride.",
            actionText: "Book Now"
        },
        {
            element: null, // Matching screen, automatically proceeds
            text: "Step 5: The app is looking for nearby drivers. Real apps take a minute, but our practice app matches you in 5 seconds!",
            actionText: "Wait for Match"
        },
        {
            element: "#btn-call-driver",
            text: "Step 6: Driver found! Rajesh Kumar is on his way in a Green Auto Rickshaw. Always call your driver to coordinate. Tap 'Call Driver'.",
            actionText: "Call Driver"
        },
        {
            element: "#btn-hang-up",
            text: "Step 7: Talk to the driver! Rajesh says he will arrive in 3 minutes. Tap the Red End Call button to hang up.",
            actionText: "End Call"
        },
        {
            element: null, // Driver arriving and trip in progress
            text: "Step 8: Watch the map! The vehicle is moving towards you. Once it arrives, the trip starts. Note down the safe OTP: 4921.",
            actionText: "Let's Ride!"
        },
        {
            element: "#stars-container",
            text: "Step 9: You have arrived! Pay the driver ₹50 cash, then give him a rating. Tap 5 Stars to appreciate Rajesh's good driving.",
            actionText: "Give Review"
        },
        {
            element: "#btn-show-certificate",
            text: "Step 10: Outstanding! You booked a ride, coordinated with the driver, and finished the trip. Tap 'FINISH & GET CERTIFICATE'!",
            actionText: "Claim Award"
        }
    ]
};

// Driver Database mock to make the simulation realistic (Bike Moto added!)
const DriverDatabase = {
    moto: {
        name: "Vijay Kumar",
        vehicle: "Black Bajaj Pulsar (Bike)",
        plate: "DL-2CA-4321",
        avatar: '<i class="fa-solid fa-motorcycle"></i>',
        phoneDialog: "Hello! Vijay here, your bike driver. I have started my bike and will reach you in 2 minutes. I am carrying a sanitized helmet for you. Please stay ready near the gate!"
    },
    auto: {
        name: "Rajesh Kumar",
        vehicle: "Green Auto Rickshaw",
        plate: "DL-1CA-1234",
        avatar: '<i class="fa-solid fa-motorcycle"></i>',
        phoneDialog: "Hello! Yes, I am Rajesh Kumar, your Auto driver. I have started my rickshaw and am arriving in 3 minutes. Please wait at the safe clinic gate. See you!"
    },
    budget: {
        name: "Amit Sharma",
        vehicle: "White Maruti Swift (UberGo)",
        plate: "DL-3CA-5678",
        avatar: '<i class="fa-solid fa-car"></i>',
        phoneDialog: "Hello! I am Amit, your Uber Go driver. I am on my way towards your location. There is little traffic, I will reach you in 5 minutes. Please make sure to verify the license plate DL-3CA-5678 when I arrive!"
    },
    premium: {
        name: "Sandeep Singh",
        vehicle: "Silver Honda City (Uber Premier)",
        plate: "DL-5CA-9012",
        avatar: '<i class="fa-solid fa-car-side"></i>',
        phoneDialog: "Good day! This is Sandeep, your premier driver. I have accepted your booking and am navigating to your pickup location. I will arrive in 2 minutes. The AC is turned on, please relax."
    }
};

/* ==========================================================================
   INITIALIZATION & LISTENERS
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
    updateLiveTime();
    setInterval(updateLiveTime, 60000); // Update clock every minute
    
    setupDimOverlay();
    setupRippleEffects();
    registerEventListeners();
    renderPastRides();
    renderWallet();
});

// Update the simulated phone header clock
function updateLiveTime() {
    const timeEl = document.getElementById("live-time");
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    hours = hours < 10 ? '0' + hours : hours;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    timeEl.textContent = `${hours}:${minutes}`;
}

// Dynamically create dimming background overlay to isolate steps in Guided mode
let dimOverlayEl = null;
function setupDimOverlay() {
    dimOverlayEl = document.createElement("div");
    dimOverlayEl.className = "body-dim-overlay";
    document.querySelector(".app-viewport").appendChild(dimOverlayEl);
    
    // Programmatic click blocking in guided mode using Capture Phase
    document.querySelector(".app-viewport").addEventListener("click", (e) => {
        if (AppState.mode === 'guided') {
            const step = AppState.guidedSteps[AppState.currentStepIndex];
            if (step && step.element) {
                // Determine if the click target is within the highlighted element, tutor, call screen, or certificate
                const isInsideHighlight = e.target.closest(step.element);
                const isInsideTutor = e.target.closest("#guide-overlay");
                const isInsideCall = e.target.closest("#call-simulator-overlay");
                const isInsideCert = e.target.closest("#certificate-modal");
                const isInsidePaymentRow = e.target.closest("#trigger-payment-sheet");
                const isInsidePaymentModal = e.target.closest("#payment-selector-modal");
                const isInsideDrawer = e.target.closest("#side-menu-drawer");
                const isInsideOpenDrawerBtn = e.target.closest("#btn-open-drawer");
                const isInsideHelpToggles = e.target.closest(".help-trigger-btn");
                const isInsideActivity = e.target.closest("#screen-activity");
                const isInsideWallet = e.target.closest("#screen-wallet");
                
                // If it is not within any allowed interactive area, block the click and play warning
                if (!isInsideHighlight && !isInsideTutor && !isInsideCall && !isInsideCert && 
                    !isInsidePaymentRow && !isInsidePaymentModal && !isInsideDrawer && 
                    !isInsideOpenDrawerBtn && !isInsideHelpToggles && !isInsideActivity && !isInsideWallet) {
                    e.stopPropagation();
                    e.preventDefault();
                    triggerTutorWarning();
                }
            }
        }
    }, true); // True activates the CAPTURE phase to intercept events before child handlers receive them
}

// High-fidelity Ripple effect for tactile touch feedback on mobile
function setupRippleEffects() {
    document.addEventListener("click", (e) => {
        const rippleTarget = e.target.closest(".ripple");
        if (!rippleTarget) return;

        // Prevent clicking disabled buttons
        if (rippleTarget.classList.contains("disabled")) return;

        const rect = rippleTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const circle = document.createElement("span");
        circle.className = "ripple-effect";
        circle.style.left = `${x}px`;
        circle.style.top = `${y}px`;

        const size = Math.max(rect.width, rect.height);
        circle.style.width = circle.style.height = `${size}px`;

        // Clean existing ripples to save DOM overhead
        const prevRipple = rippleTarget.querySelector(".ripple-effect");
        if (prevRipple) prevRipple.remove();

        rippleTarget.appendChild(circle);
        setTimeout(() => circle.remove(), 600);
    });
}

// Audio Engine utilizing Web Audio API (Synthesizing sounds locally without files)
const AudioSynth = {
    ctx: null,
    
    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },
    
    playBeep(freq = 440, type = 'sine', duration = 0.1, volume = 0.1) {
        try {
            this.init();
            const osc = this.ctx.createOscillator();
            const gainNode = this.ctx.createGain();
            
            osc.connect(gainNode);
            gainNode.connect(this.ctx.destination);
            
            osc.frequency.value = freq;
            osc.type = type;
            
            gainNode.gain.setValueAtTime(volume, this.ctx.currentTime);
            // Exponential decay for soft ending
            gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
            
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            console.warn("Audio Context blocked or not supported:", e);
        }
    },
    
    playRingTone(duration = 2.0) {
        try {
            this.init();
            const startTime = this.ctx.currentTime;
            
            // Create double frequency ring tone (440Hz + 480Hz) to mimic real phone ring
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc1.frequency.value = 440;
            osc2.frequency.value = 480;
            
            gain.gain.setValueAtTime(0.12, startTime);
            gain.gain.setValueAtTime(0, startTime + 0.4);
            gain.gain.setValueAtTime(0.12, startTime + 0.6);
            gain.gain.setValueAtTime(0, startTime + 1.8);
            
            osc1.start(startTime);
            osc2.start(startTime);
            
            osc1.stop(startTime + duration);
            osc2.stop(startTime + duration);
        } catch (e) {
            console.warn("Ringtone error", e);
        }
    },
    
    playSuccessSound() {
        // Melodic arpeggio for positive reinforcement
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        notes.forEach((freq, idx) => {
            setTimeout(() => {
                this.playBeep(freq, 'triangle', 0.25, 0.15);
            }, idx * 120);
        });
    },

    playWarningSound() {
        this.playBeep(180, 'sawtooth', 0.3, 0.15);
    }
};

/* ==========================================================================
   SCREEN NAVIGATION & ROUTING
   ========================================================================== */
function navigateToScreen(screenId) {
    // Hide all screens
    const screens = document.querySelectorAll(".app-screen");
    screens.forEach(screen => screen.classList.remove("active"));
    
    // Show target screen
    const target = document.getElementById(screenId);
    if (target) {
        target.classList.add("active");
        target.scrollTop = 0; // Reset scroll position to top
        AppState.currentScreen = screenId;
    }
    
    // Automatically manage guided highlight repositioning based on the active screen
    if (AppState.mode === 'guided') {
        alignGuidedStepWithScreen(screenId);
    }
}

// Map the walkthrough index correctly when the screen changes
function alignGuidedStepWithScreen(screenId) {
    clearHighlight();
    
    let stepTargetIndex = -1;
    
    switch (screenId) {
        case 'screen-welcome':
            stepTargetIndex = 0;
            break;
        case 'screen-home':
            stepTargetIndex = 1;
            break;
        case 'screen-search':
            stepTargetIndex = 2;
            break;
        case 'screen-ride-select':
            stepTargetIndex = AppState.currentStepIndex === 3 ? 3 : 4;
            break;
        case 'screen-matching':
            stepTargetIndex = 5;
            break;
        case 'screen-driver-arriving':
            // If they haven't called the driver yet, show step 6. Else show step 8.
            stepTargetIndex = !AppState.hasCalledDriver ? 6 : 8;
            break;
        case 'screen-trip-progress':
            stepTargetIndex = 8;
            break;
        case 'screen-completed':
            stepTargetIndex = AppState.ratingSelected === 0 ? 9 : 10;
            break;
        case 'screen-activity':
            document.getElementById("guide-instruction-text").textContent = "This is your Activity Page! Here you can see past rides, dates, routes, and reviews. Tapping 'Book Again' on a card is a shortcut to instantly rebook the same trip without typing!";
            document.getElementById("btn-guide-action").style.display = "none";
            restoreTutor();
            return;
        case 'screen-wallet':
            document.getElementById("guide-instruction-text").textContent = "This is your Uber Wallet! Here you can see your virtual balance and transaction history. Click any quick amount (like +₹100) or type in the box, then tap 'ADD MONEY TO WALLET' to recharge your account!";
            document.getElementById("btn-guide-action").style.display = "none";
            restoreTutor();
            return;
    }
    
    if (stepTargetIndex !== -1) {
        triggerGuidedStep(stepTargetIndex);
    }
}

/* ==========================================================================
   TUTOR HIGHLIGHT & SAFETY SYSTEM
   ========================================================================== */
function clearHighlight() {
    const highlights = document.querySelectorAll(".guided-highlight");
    highlights.forEach(el => el.classList.remove("guided-highlight"));
    if (dimOverlayEl) dimOverlayEl.classList.remove("active");
}

function highlightElement(selector) {
    clearHighlight();
    if (!selector) return;
    
    const element = document.querySelector(selector);
    if (element) {
        element.classList.add("guided-highlight");
        if (dimOverlayEl) dimOverlayEl.classList.add("active");
    }
}

function triggerGuidedStep(stepIndex) {
    AppState.currentStepIndex = stepIndex;
    const step = AppState.guidedSteps[stepIndex];
    
    if (!step) return;
    
    // Automatically restore Sathi overlay on new steps so they can read the next instruction
    restoreTutor();
    
    // Show tutor overlay
    const tutorPanel = document.getElementById("guide-overlay");
    tutorPanel.classList.add("active");
    
    // Set instruction text
    document.getElementById("guide-instruction-text").textContent = step.text;
    
    // HIDE Sathi's action button if they need to tap a highlighted element in the mock app
    // This prevents first-time users from getting confused and tapping Sathi's button instead of the real UI!
    const actionBtn = document.getElementById("btn-guide-action");
    if (step.element) {
        actionBtn.style.display = "none";
    } else {
        actionBtn.style.display = "inline-block";
        actionBtn.textContent = step.actionText;
    }
    
    // Focus highlight
    if (step.element) {
        highlightElement(step.element);
    } else {
        clearHighlight();
    }
}

function triggerTutorWarning() {
    AudioSynth.playWarningSound();
    
    // Visual shake on Sathi overlay to draw attention
    const tutorPanel = document.getElementById("guide-overlay");
    tutorPanel.style.animation = "shakeTutor 0.4s ease";
    setTimeout(() => {
        tutorPanel.style.animation = "";
    }, 400);

    // Gently update instructions in bubbles to prompt correct behavior
    const step = AppState.guidedSteps[AppState.currentStepIndex];
    if (step) {
        const warningTexts = [
            "Oops! Tap the glowing buttons to learn the path safely.",
            "Don't worry! Let's focus on the highlighted golden box.",
            "That's a different button. Try clicking the glowing option instead!"
        ];
        const randomWarning = warningTexts[Math.floor(Math.random() * warningTexts.length)];
        document.getElementById("guide-instruction-text").textContent = `${randomWarning} \n\n${step.text}`;
    }
}

/* Add custom CSS shaking keyframes dynamically to save style sheet space */
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes shakeTutor {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-8px); }
    75% { transform: translateX(8px); }
}
`;
document.head.appendChild(styleSheet);

/* ==========================================================================
   EVENT HANDLERS & REGISTRATION
   ========================================================================== */
function registerEventListeners() {
    
    // Welcome Buttons
    document.getElementById("btn-start-guided").addEventListener("click", () => {
        AppState.mode = 'guided';
        AudioSynth.playBeep(523.25, 'sine', 0.15, 0.1); // Play starting sound
        navigateToScreen('screen-home');
    });

    document.getElementById("btn-start-solo").addEventListener("click", () => {
        AppState.mode = 'solo';
        AudioSynth.playBeep(659.25, 'sine', 0.15, 0.1);
        clearHighlight();
        
        // Hide Sathi panel during solo mode (only appears on demand or finish)
        document.getElementById("guide-overlay").classList.remove("active");
        navigateToScreen('screen-home');
    });

    // Home Screen Interactions
    document.getElementById("trigger-search").addEventListener("click", () => {
        if (AppState.mode === 'guided' && AppState.currentStepIndex !== 1) {
            triggerTutorWarning();
            return;
        }
        navigateToScreen('screen-search');
    });

    // Quick destination items booking shortcut
    const quickItems = document.querySelectorAll(".suggestion-item");
    quickItems.forEach(item => {
        item.addEventListener("click", () => {
            if (AppState.mode === 'guided') {
                // In guided mode, they MUST tap the search bar first
                triggerTutorWarning();
                return;
            }
            
            const dest = item.getAttribute("data-destination");
            AppState.selectedDestination = dest;
            
            // Bypass search typing and head straight to ride selector
            initializeRideSelection(dest);
        });
    });

    // Search Screen Back Button
    document.getElementById("btn-search-back").addEventListener("click", () => {
        navigateToScreen('screen-home');
    });

    // Virtual Suggestions list on search screen
    const searchRows = document.querySelectorAll(".result-row");
    searchRows.forEach(row => {
        row.addEventListener("click", () => {
            const dest = row.getAttribute("data-destination");
            
            if (AppState.mode === 'guided') {
                if (dest !== "City General Hospital") {
                    triggerTutorWarning();
                    return;
                }
            }
            
            simulateSearchTyping(dest, () => {
                setTimeout(() => {
                    initializeRideSelection(dest);
                }, 800);
            });
        });
    });

    // Ride Selector Cards
    const rideCards = document.querySelectorAll(".ride-card");
    rideCards.forEach(card => {
        card.addEventListener("click", () => {
            const type = card.getAttribute("data-ride-type");
            const price = card.getAttribute("data-price");
            
            if (AppState.mode === 'guided') {
                // Must select Auto rickshaw to proceed
                if (type !== 'auto') {
                    triggerTutorWarning();
                    return;
                }
            }
            
            // Toggle active selection
            rideCards.forEach(c => c.classList.remove("active"));
            card.classList.add("active");
            
            AppState.selectedRide = type;
            AppState.selectedPrice = price;
            
            AudioSynth.playBeep(440, 'triangle', 0.08, 0.08);

            if (AppState.mode === 'guided' && AppState.currentStepIndex === 3) {
                // Advance tutorial to Confirm Booking step
                triggerGuidedStep(4);
            }
        });
    });

    // Ride Select Screen Back
    document.getElementById("btn-ride-back").addEventListener("click", () => {
        navigateToScreen('screen-search');
    });

    // Confirm Ride Button
    document.getElementById("btn-confirm-ride").addEventListener("click", () => {
        if (AppState.mode === 'guided' && AppState.currentStepIndex !== 4) {
            triggerTutorWarning();
            return;
        }
        
        navigateToScreen('screen-matching');
        simulateDriverMatching();
    });

    // Driver Arriving Actions
    document.getElementById("btn-call-driver").addEventListener("click", () => {
        if (AppState.mode === 'guided' && AppState.currentStepIndex !== 6) {
            triggerTutorWarning();
            return;
        }
        triggerDriverPhoneCall();
    });

    document.getElementById("btn-hang-up").addEventListener("click", () => {
        if (AppState.mode === 'guided' && AppState.currentStepIndex !== 7) {
            triggerTutorWarning();
            return;
        }
        terminateDriverCall();
    });

    document.getElementById("btn-cancel-arriving").addEventListener("click", () => {
        // Safe reset back home
        resetSimulatorData();
        navigateToScreen('screen-home');
    });

    // Star Rating click actions
    const stars = document.querySelectorAll(".star");
    stars.forEach(star => {
        star.addEventListener("click", () => {
            const score = parseInt(star.getAttribute("data-star"));
            
            // Set active states on stars
            stars.forEach(s => {
                const sVal = parseInt(s.getAttribute("data-star"));
                if (sVal <= score) {
                    s.classList.add("active");
                } else {
                    s.classList.remove("active");
                }
            });
            
            AppState.ratingSelected = score;
            AudioSynth.playSuccessSound();
            
            // Prompt feedback
            const feedbackTextEl = document.getElementById("rating-feedback");
            feedbackTextEl.style.color = "var(--color-success)";
            feedbackTextEl.textContent = `Thank you! Rated Rajesh ${score} Stars!`;
            
            // Unlock final booking completion button
            const confirmCertBtn = document.getElementById("btn-show-certificate");
            confirmCertBtn.classList.remove("disabled");
            
            if (AppState.mode === 'guided') {
                triggerGuidedStep(10);
            }
        });
    });

    // Show Certificate Trigger
    document.getElementById("btn-show-certificate").addEventListener("click", () => {
        if (AppState.mode === 'guided' && AppState.currentStepIndex !== 10) {
            triggerTutorWarning();
            return;
        }
        
        // Log this completed ride in the Activity history dynamically!
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        let ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12; // 12 instead of 0
        minutes = minutes < 10 ? '0' + minutes : minutes;
        const timeStr = `${hours}:${minutes} ${ampm}`;
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const dateStr = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}, ${timeStr}`;
        
        const matchedDriver = DriverDatabase[AppState.selectedRide] || DriverDatabase['auto'];
        
        AppState.pastRides.unshift({
            date: dateStr,
            pickup: "My Current Location",
            destination: AppState.selectedDestination || "City General Hospital",
            rideType: AppState.selectedRide,
            vehicle: matchedDriver.vehicle,
            price: AppState.selectedPrice,
            rating: AppState.ratingSelected || 5
        });
        
        // Re-render the Activity page
        renderPastRides();
        
        openCompletionCertificate();
    });

    // Close certificate & Reset
    document.getElementById("btn-close-cert").addEventListener("click", () => {
        document.getElementById("certificate-modal").classList.remove("active");
    });

    document.getElementById("btn-reset-simulator").addEventListener("click", () => {
        document.getElementById("certificate-modal").classList.remove("active");
        resetSimulatorData();
        navigateToScreen('screen-welcome');
    });

    // Share Certificate (Mock alert to make user feel happy)
    document.getElementById("btn-share-cert").addEventListener("click", () => {
        const userName = document.getElementById("cert-user-name").value || "Digital Champion";
        if (navigator.share) {
            navigator.share({
                title: 'Safe Ride Booking Certified!',
                text: `I just learned how to safely book rides using the Uber Mock App! Certified Digital mobility Champion!`,
                url: window.location.href,
            }).catch(err => console.log(err));
        } else {
            alert(`Amazing! Congratulations ${userName}, you can print this screen or show your family this beautiful badge of honor!`);
        }
    });

    // Sathi floating overlay bottom action
    document.getElementById("btn-guide-action").addEventListener("click", () => {
        AudioSynth.playBeep(600, 'sine', 0.1, 0.05);
        
        if (AppState.currentStepIndex === 0) {
            // Welcome screen, advance directly to search trigger on home screen
            navigateToScreen('screen-home');
        } else {
            // Read current step and gently pulse the highlight marker for accessibility focus
            const step = AppState.guidedSteps[AppState.currentStepIndex];
            if (step && step.element) {
                const el = document.querySelector(step.element);
                if (el) {
                    el.style.animation = "none";
                    setTimeout(() => {
                        el.style.animation = "glowPulse 1s infinite alternate";
                    }, 50);
                }
            }
        }
    });

    // Sathi Minimize Button
    document.getElementById("btn-minimize-tutor").addEventListener("click", (e) => {
        e.stopPropagation();
        minimizeTutor();
    });

    // Sathi Restore Badge
    document.getElementById("tutor-restore-badge").addEventListener("click", (e) => {
        e.stopPropagation();
        restoreTutor();
    });

    // Sathi Header togglers (NEW!)
    document.querySelectorAll(".help-trigger-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleTutor();
        });
    });

    // Side Menu Drawer Open / Close (NEW!)
    document.getElementById("btn-open-drawer").addEventListener("click", (e) => {
        e.stopPropagation();
        document.getElementById("side-menu-drawer").classList.add("active");
    });

    document.getElementById("btn-close-drawer").addEventListener("click", (e) => {
        e.stopPropagation();
        document.getElementById("side-menu-drawer").classList.remove("active");
    });

    document.getElementById("side-menu-drawer").addEventListener("click", (e) => {
        if (e.target === document.getElementById("side-menu-drawer")) {
            document.getElementById("side-menu-drawer").classList.remove("active");
        }
    });

    // Payment Selector Modal Open / Close (NEW!)
    document.getElementById("trigger-payment-sheet").addEventListener("click", (e) => {
        e.stopPropagation();
        document.getElementById("payment-selector-modal").classList.add("active");
    });

    document.getElementById("btn-close-payment-sheet").addEventListener("click", (e) => {
        e.stopPropagation();
        document.getElementById("payment-selector-modal").classList.remove("active");
    });

    // Select Payment Option Selection click handler (NEW!)
    const payItems = document.querySelectorAll(".payment-option-item");
    payItems.forEach(item => {
        item.addEventListener("click", () => {
            payItems.forEach(i => i.classList.remove("active"));
            item.classList.add("active");
            
            const method = item.getAttribute("data-pay-method");
            const name = item.getAttribute("data-pay-name");
            const iconClass = item.getAttribute("data-pay-icon");
            
            // Update App State
            AppState.selectedPaymentMethod = method;
            
            // Update payment row in Ride selection screen
            document.getElementById("selected-payment-name-text").textContent = name;
            document.getElementById("selected-payment-icon-wrapper").innerHTML = `<i class="fa-solid ${iconClass}"></i>`;
            
            // Update text coloring and badge
            const badge = document.getElementById("payment-status-badge");
            badge.textContent = "Change";
            badge.style.color = "var(--color-primary)";
            
            AudioSynth.playBeep(480, 'sine', 0.1, 0.05);
            
            // Close sheet
            setTimeout(() => {
                document.getElementById("payment-selector-modal").classList.remove("active");
            }, 300);
        });
    });

    // Drawer "Your Rides" Link (NEW!)
    document.getElementById("link-drawer-rides").addEventListener("click", (e) => {
        e.stopPropagation();
        document.getElementById("side-menu-drawer").classList.remove("active");
        navigateToScreen('screen-activity');
    });

    // Activity Back Button
    document.getElementById("btn-activity-back").addEventListener("click", () => {
        navigateToScreen('screen-home');
    });

    // Activity Help toggle
    document.getElementById("btn-activity-help-toggle").addEventListener("click", (e) => {
        e.stopPropagation();
        toggleTutor();
    });

    // Drawer "Wallet & Payments" Link (NEW!)
    document.getElementById("link-drawer-wallet").addEventListener("click", (e) => {
        e.stopPropagation();
        document.getElementById("side-menu-drawer").classList.remove("active");
        navigateToScreen('screen-wallet');
    });

    // Wallet Back Button (NEW!)
    document.getElementById("btn-wallet-back").addEventListener("click", () => {
        navigateToScreen('screen-home');
    });

    // Wallet Help toggle (NEW!)
    document.getElementById("btn-wallet-help-toggle").addEventListener("click", (e) => {
        e.stopPropagation();
        toggleTutor();
    });

    // Quick recharge buttons click handlers (NEW!)
    const quickRecharges = document.querySelectorAll(".btn-quick-amount");
    quickRecharges.forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            quickRecharges.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            
            const amount = btn.getAttribute("data-amount");
            document.getElementById("input-recharge-amount").value = amount;
            AudioSynth.playBeep(440, 'triangle', 0.08, 0.08);
        });
    });

    // Recharge Wallet Submit handler (NEW!)
    document.getElementById("btn-recharge-submit").addEventListener("click", (e) => {
        e.stopPropagation();
        
        const inputAmount = document.getElementById("input-recharge-amount");
        const val = parseFloat(inputAmount.value);
        
        if (isNaN(val) || val < 10) {
            AudioSynth.playWarningSound();
            alert("Please enter a valid amount of ₹10 or more to practice recharge.");
            return;
        }
        
        // Add to wallet balance
        AppState.walletBalance += val;
        
        // Log transaction history
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        let ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        minutes = minutes < 10 ? '0' + minutes : minutes;
        const timeStr = `${hours}:${minutes} ${ampm}`;
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const dateStr = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}, ${timeStr}`;
        
        AppState.walletTransactions.unshift({
            title: "Wallet Recharge Successful",
            date: dateStr,
            amount: `+ ₹${val.toFixed(2)}`,
            type: "plus"
        });
        
        // Play success chime and update UI
        AudioSynth.playSuccessSound();
        showNotificationToast(`Recharged ₹${val.toFixed(2)} successfully!`);
        
        // Reset inputs and active buttons
        inputAmount.value = "";
        quickRecharges.forEach(b => b.classList.remove("active"));
        
        // Re-render
        renderWallet();
    });
}

/* ==========================================================================
   SIMULATION WORKFLOWS & ANIMATIONS
   ========================================================================== */

// Simulated typing in search box to educate first-time keyboard searchers
function simulateSearchTyping(text, onComplete) {
    const inputDest = document.getElementById("input-destination");
    inputDest.value = "";
    
    let index = 0;
    const typingSpeed = 70; // typing delay in ms
    
    // Clear button visible state
    const clearBtn = document.getElementById("btn-clear-dest");
    clearBtn.style.display = "block";
    
    function type() {
        if (index < text.length) {
            inputDest.value += text.charAt(index);
            index++;
            // Soft click sound on typing keys
            AudioSynth.playBeep(800, 'sine', 0.02, 0.03);
            setTimeout(type, typingSpeed);
        } else {
            if (onComplete) onComplete();
        }
    }
    
    type();
}

// Setup Ride Selection layout based on destination
function initializeRideSelection(destination) {
    AppState.selectedDestination = destination;
    
    // Dynamic text labelling in booking map and progress summary card
    document.getElementById("ride-map-dest-label").textContent = destination;
    document.getElementById("progress-dest-label").textContent = destination;
    document.getElementById("progress-dest-text").textContent = destination;
    
    // Advance navigation
    navigateToScreen('screen-ride-select');
    
    if (AppState.mode === 'guided') {
        triggerGuidedStep(3);
    }
}

// Simulate Booking Radar Search
function simulateDriverMatching() {
    AudioSynth.playBeep(330, 'sine', 0.4, 0.08);
    
    // Match in 15 seconds (as requested!) for high fidelity realistic search experience
    setTimeout(() => {
        if (AppState.currentScreen !== 'screen-matching') return; // Cancelled
        
        // Select matched driver info based on ride selection
        const driverInfo = DriverDatabase[AppState.selectedRide] || DriverDatabase['auto'];
        
        // Feed UI with specific driver metadata
        document.getElementById("driver-name-label").textContent = `${driverInfo.name} (Partner)`;
        document.getElementById("driver-vehicle-label").textContent = driverInfo.vehicle;
        document.getElementById("driver-plate-label").textContent = driverInfo.plate;
        document.getElementById("call-driver-name").textContent = driverInfo.name;
        
        // SVG Cab Icon updates
        const animatedIconEl = document.getElementById("animated-cab-icon");
        const progressIconEl = document.getElementById("running-cab-icon");
        
        if (AppState.selectedRide === 'auto') {
            animatedIconEl.innerHTML = "&#xf21c;"; // Auto Rickshaw/Motorcycle FontAwesome glyph
            progressIconEl.innerHTML = "&#xf21c;";
        } else {
            animatedIconEl.innerHTML = "&#xf1b9;"; // Sedan Car Glyph
            progressIconEl.innerHTML = "&#xf1b9;";
        }
        
        AudioSynth.playSuccessSound();
        navigateToScreen('screen-driver-arriving');
        
        // Show Top Native Notification Toast (NEW!)
        showNotificationToast(`${driverInfo.name} (${driverInfo.vehicle}) has accepted your booking!`);
        
        // Trigger simulated cab movement towards pickup pin
        animateCabOnArrivingMap();
    }, 15000);
}

// Animate Cab Pin arriving towards Pickup on dynamic map SVG using path curve tracking
function animateCabOnArrivingMap() {
    const cabMarker = document.getElementById("animated-cab");
    const path = document.getElementById("arriving-route-path");
    if (!cabMarker || !path) return;
    
    const totalLength = path.getTotalLength();
    let duration = 15000; // 15 seconds arrival time (increased as requested!)
    let startTimestamp = null;
    
    function step(timestamp) {
        if (!startTimestamp) startTimestamp = timestamp;
        let progress = timestamp - startTimestamp;
        let t = Math.min(progress / duration, 1);
        
        // Retrieve physical coordinates along the road curve perfectly!
        const currentDistance = t * totalLength;
        const point = path.getPointAtLength(currentDistance);
        
        // Compute tangent angle for realistic vehicle rotation/turning!
        const delta = 2; // small offset in px
        const pPrev = path.getPointAtLength(Math.max(0, currentDistance - delta));
        const pNext = path.getPointAtLength(Math.min(totalLength, currentDistance + delta));
        const angle = Math.atan2(pNext.y - pPrev.y, pNext.x - pPrev.x) * 180 / Math.PI;
        
        // Default FontAwesome side-profile icon faces left.
        // Add 180 deg correction so it faces forward along its line of motion!
        const rotationAngle = angle + 180;
        
        cabMarker.setAttribute("transform", `translate(${point.x}, ${point.y}) rotate(${rotationAngle})`);
        
        // Update live ETA label on card
        const etaVal = Math.max(1, Math.ceil((1 - t) * 3));
        document.getElementById("arriving-eta").textContent = `Arrives in ${etaVal} mins`;
        
        if (t < 1) {
            // Check if user transitioned screen during movement (e.g. cancelled/call)
            if (AppState.currentScreen === 'screen-driver-arriving') {
                window.requestAnimationFrame(step);
            }
        } else {
            // Cab arrived! Automatically transition to trip progress
            handleCabArrivedPickup();
        }
    }
    
    window.requestAnimationFrame(step);
}

// Call Simulator trigger
let callInterval = null;
function triggerDriverPhoneCall() {
    AudioSynth.playRingTone(2.0);
    
    const overlay = document.getElementById("call-simulator-overlay");
    overlay.classList.add("active");
    
    const stateText = document.getElementById("call-state-text");
    const dialogBox = document.getElementById("call-dialogue-box");
    
    stateText.textContent = "DIALING DRIVER...";
    dialogBox.style.display = "none";
    
    // Simulate Ringing Sound and pick up in 3 seconds
    let ringCount = 0;
    callInterval = setInterval(() => {
        ringCount++;
        if (ringCount < 2) {
            AudioSynth.playRingTone(2.0);
        } else {
            clearInterval(callInterval);
            // Driver picks up the call!
            stateText.textContent = "CALL IN PROGRESS - SPEAK NOW";
            dialogBox.style.display = "block";
            
            // Fill dialog bubble content with driver voice dialogue
            const driverInfo = DriverDatabase[AppState.selectedRide] || DriverDatabase['auto'];
            dialogBox.querySelector(".bubble-incoming").textContent = `"${driverInfo.phoneDialog}"`;
            
            // Tone notification when picked up
            AudioSynth.playBeep(600, 'sine', 0.15, 0.05);
            
            AppState.hasCalledDriver = true;
            if (AppState.mode === 'guided') {
                triggerGuidedStep(7);
            }
        }
    }, 2500);
}

function terminateDriverCall() {
    clearInterval(callInterval);
    AudioSynth.playBeep(300, 'sawtooth', 0.2, 0.08); // Hangup tone
    
    document.getElementById("call-simulator-overlay").classList.remove("active");
    
    if (AppState.mode === 'guided' && AppState.currentStepIndex === 7) {
        triggerGuidedStep(8);
    }
}

// Automatically start trip once cab reaches pickup spot
function handleCabArrivedPickup() {
    AudioSynth.playSuccessSound();
    navigateToScreen('screen-trip-progress');
    
    // Update live pricing fields
    document.getElementById("progress-cost-text").textContent = AppState.selectedPrice;
    document.getElementById("final-cost-text").textContent = AppState.selectedPrice;
    
    // Show Top Native Arrival Notification (NEW!)
    const driverInfo = DriverDatabase[AppState.selectedRide] || DriverDatabase['auto'];
    showNotificationToast(`${driverInfo.name} has arrived at your location!`);
    
    // Trigger simulated progress along trip route
    animateTripProgress();
}

// Animate running taxi on progress map SVG using curve-tracking API
function animateTripProgress() {
    const cabMarker = document.getElementById("running-cab");
    const progressBar = document.getElementById("trip-progress-bar");
    const path = document.getElementById("progress-route-path");
    if (!cabMarker || !progressBar || !path) return;
    
    const totalLength = path.getTotalLength();
    let duration = 30000; // 30 seconds trip duration (increased as requested!)
    let startTimestamp = null;
    progressBar.style.width = "0%";
    
    function step(timestamp) {
        if (!startTimestamp) startTimestamp = timestamp;
        let progress = timestamp - startTimestamp;
        let t = Math.min(progress / duration, 1);
        
        // Retrieve physical coordinates along progress SVG route perfectly!
        const currentDistance = t * totalLength;
        const point = path.getPointAtLength(currentDistance);
        
        // Compute tangent angle for realistic vehicle rotation/turning!
        const delta = 2; // small offset in px
        const pPrev = path.getPointAtLength(Math.max(0, currentDistance - delta));
        const pNext = path.getPointAtLength(Math.min(totalLength, currentDistance + delta));
        const angle = Math.atan2(pNext.y - pPrev.y, pNext.x - pPrev.x) * 180 / Math.PI;
        
        // Default FontAwesome icon faces left. Traveling rightwards (0 deg angle)
        // Add 180 deg correction so it faces forward!
        const rotationAngle = angle + 180;
        
        cabMarker.setAttribute("transform", `translate(${point.x}, ${point.y}) rotate(${rotationAngle})`);
        
        // Progress fill updating
        progressBar.style.width = `${t * 100}%`;
        
        // ETA counter labels
        const etaVal = Math.max(0, Math.ceil((1 - t) * 4));
        document.getElementById("trip-eta").textContent = etaVal > 0 ? `${etaVal} mins remaining` : "Arrived!";
        
        if (t < 1) {
            if (AppState.currentScreen === 'screen-trip-progress') {
                window.requestAnimationFrame(step);
            }
        } else {
            // Arrived safely at destination!
            handleTripFinished();
        }
    }
    
    window.requestAnimationFrame(step);
}

function handleTripFinished() {
    AudioSynth.playSuccessSound();
    navigateToScreen('screen-completed');
    
    // Update realistic fare receipt elements based on selection (NEW FARE RECEIPT BREAKDOWN MATH!)
    let priceStr = AppState.selectedPrice; // e.g. "₹50", "₹90", "₹150", "₹25"
    let priceNum = parseInt(priceStr.replace(/[^0-9]/g, '')) || 50;
    
    // Compute receipts breakdown
    let tax = (priceNum * 0.05).toFixed(2);
    let fee = (priceNum * 0.05).toFixed(2);
    let surcharge = (priceNum * 0.14).toFixed(2);
    let base = (priceNum - parseFloat(tax) - parseFloat(fee) - parseFloat(surcharge)).toFixed(2);
    
    document.getElementById("receipt-base").textContent = `₹${base}`;
    document.getElementById("receipt-surcharge").textContent = `₹${surcharge}`;
    document.getElementById("receipt-tax").textContent = `₹${tax}`;
    document.getElementById("receipt-fee").textContent = `₹${fee}`;
    document.getElementById("receipt-total-fare").textContent = `₹${priceNum.toFixed(2)}`;
    
    // Update trip progress info box method summary
    let methodText = "Cash";
    if (AppState.selectedPaymentMethod === 'wallet') methodText = "Uber Wallet Balance";
    if (AppState.selectedPaymentMethod === 'credit') methodText = "Credit Card (SBI ...4321)";
    if (AppState.selectedPaymentMethod === 'debit') methodText = "Debit Card (HDFC ...8765)";
    document.getElementById("progress-payment-text-lbl").innerHTML = `${methodText} (Paid <span id="progress-cost-text">${priceStr}</span>)`;
    
    // If prepaid mode (Wallet / Credit / Debit) was selected, update the text to show "PAID ONLINE" (Safety Literacy)
    const labelEl = document.getElementById("receipt-due-label");
    const remindEl = document.getElementById("receipt-due-remind");
    const cashBox = document.getElementById("cash-payment-info-box");
    
    if (AppState.selectedPaymentMethod && AppState.selectedPaymentMethod !== 'cash') {
        labelEl.textContent = "AMOUNT PAID DIGITALLY (PREPAID)";
        labelEl.style.color = "var(--color-primary)";
        remindEl.textContent = "Payment was settled digitally. No cash is due to the driver!";
        remindEl.style.color = "var(--color-primary)";
        cashBox.style.borderColor = "var(--color-primary)";
        cashBox.style.backgroundColor = "var(--color-primary-light)";
    } else {
        labelEl.textContent = "CASH AMOUNT TO PAY DRIVER";
        labelEl.style.color = "#27ae60";
        remindEl.textContent = "Please hand this exact cash amount to the driver now.";
        remindEl.style.color = "#219653";
        cashBox.style.borderColor = "var(--color-success)";
        cashBox.style.backgroundColor = "var(--color-success-bg)";
    }

    // Deduct from wallet prepaid balance if wallet was used! (NEW PREMIUM LOGIC!)
    if (AppState.selectedPaymentMethod === 'wallet') {
        AppState.walletBalance -= priceNum;
        
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        let ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        minutes = minutes < 10 ? '0' + minutes : minutes;
        const timeStr = `${hours}:${minutes} ${ampm}`;
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const dateStr = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}, ${timeStr}`;
        
        AppState.walletTransactions.unshift({
            title: `Ride to ${AppState.selectedDestination || "Hospital"}`,
            date: dateStr,
            amount: `- ₹${priceNum.toFixed(2)}`,
            type: "minus"
        });
        
        // Re-render
        renderWallet();
        
        // Sathi coaches them if overdraft/negative occurs! (Prepaid balance reminder)
        if (AppState.walletBalance < 0) {
            setTimeout(() => {
                document.getElementById("guide-instruction-text").textContent = "Oh look! Your wallet balance has gone negative (below ₹0) because of the ride cost deduction! That is totally fine in our sandbox. Tapping 'Wallet & Payments' in the menu drawer allows you to practice recharging it!";
                document.getElementById("btn-guide-action").style.display = "none";
                restoreTutor();
            }, 3500);
        }
    }
}

// Spark certificate unlocking celebrations
function openCompletionCertificate() {
    AudioSynth.playSuccessSound();
    
    // Show certificate modal
    const modal = document.getElementById("certificate-modal");
    modal.classList.add("active");
    
    // Set date dynamically
    const dateEl = document.getElementById("cert-date");
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = new Date().toLocaleDateString('en-US', options);
    
    // Start colorful confetti particle shower
    triggerConfettiExplosion();
}

function triggerConfettiExplosion() {
    const container = document.getElementById("confetti-container");
    container.innerHTML = ""; // Clear existing
    
    const colors = ["#ff4757", "#2ed573", "#1e90ff", "#ffa502", "#eb4d4b", "#6ab04c", "#9b59b6", "#f1c40f"];
    
    for (let i = 0; i < 60; i++) {
        const particle = document.createElement("div");
        particle.className = "confetti-particle";
        
        // Random dimensions and physics settings
        const width = Math.random() * 8 + 6;
        const height = Math.random() * 12 + 6;
        particle.style.width = `${width}px`;
        particle.style.height = `${height}px`;
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        // Spawn positions horizontally
        particle.style.left = `${Math.random() * 100}%`;
        
        // Spreading animation offsets
        const delay = Math.random() * 3;
        const duration = Math.random() * 2.5 + 2;
        particle.style.animationDelay = `${delay}s`;
        particle.style.animationDuration = `${duration}s`;
        
        container.appendChild(particle);
    }
}

// Reset data structures to let user practice multiple times
function resetSimulatorData() {
    clearHighlight();
    
    AppState.selectedDestination = '';
    AppState.selectedRide = 'auto';
    AppState.selectedPrice = '₹50';
    AppState.selectedPaymentMethod = 'cash';
    AppState.currentStepIndex = 0;
    AppState.hasCalledDriver = false;
    AppState.ratingSelected = 0;
    
    // Reset Sathi state to restore
    restoreTutor();
    
    // Reset search inputs
    document.getElementById("input-destination").value = "";
    document.getElementById("btn-clear-dest").style.display = "none";
    
    // Reset payment method selector row visual labels
    document.getElementById("selected-payment-name-text").textContent = "Cash Payment (Pay driver when ride ends)";
    document.getElementById("selected-payment-icon-wrapper").innerHTML = `<i class="fa-solid fa-wallet"></i>`;
    
    // Reset active class on payment options list
    const payItems = document.querySelectorAll(".payment-option-item");
    payItems.forEach(i => {
        if (i.getAttribute("data-pay-method") === 'cash') {
            i.classList.add("active");
        } else {
            i.classList.remove("active");
        }
    });
    
    const paymentBadge = document.getElementById("payment-status-badge");
    paymentBadge.textContent = "Change";
    paymentBadge.style.color = "#a4b0be";
    
    // Reset ratings stars visual classes
    const stars = document.querySelectorAll(".star");
    stars.forEach(s => s.className = "fa-regular fa-star star ripple");
    document.getElementById("rating-feedback").textContent = "Select stars to finish";
    document.getElementById("rating-feedback").style.color = "#a4b0be";
    
    // Reset button states
    document.getElementById("btn-show-certificate").classList.add("disabled");
    
    // Recenter map SVGs markers to zero starting positions
    const arrCab = document.getElementById("animated-cab");
    if (arrCab) arrCab.setAttribute("transform", "translate(200, 20)");
    
    const runCab = document.getElementById("running-cab");
    if (runCab) runCab.setAttribute("transform", "translate(80, 150)");
    
    const progBar = document.getElementById("trip-progress-bar");
    if (progBar) progBar.style.width = "0%";
    
    // Close side menu and payment selector modal if open
    document.getElementById("side-menu-drawer").classList.remove("active");
    document.getElementById("payment-selector-modal").classList.remove("active");
}

// Sathi minimize and restore actions to manage view overlaps
function minimizeTutor() {
    const panel = document.getElementById("guide-overlay");
    const badge = document.getElementById("tutor-restore-badge");
    if (panel && badge) {
        panel.classList.add("minimized");
        badge.classList.add("active");
    }
}

function restoreTutor() {
    const panel = document.getElementById("guide-overlay");
    const badge = document.getElementById("tutor-restore-badge");
    if (panel && badge) {
        panel.classList.remove("minimized");
        badge.classList.remove("active");
    }
}

function toggleTutor() {
    const panel = document.getElementById("guide-overlay");
    if (panel) {
        if (panel.classList.contains("minimized") || !panel.classList.contains("active")) {
            restoreTutor();
        } else {
            minimizeTutor();
        }
    }
}

// Show native-style Top Notification banner toast
function showNotificationToast(message) {
    const toast = document.getElementById("mock-notification");
    const textEl = document.getElementById("notif-message-text");
    if (toast && textEl) {
        textEl.textContent = message;
        toast.classList.add("active");
        AudioSynth.playBeep(580, 'sine', 0.25, 0.08); // Notification sound
        
        // Hide after 4.5 seconds
        setTimeout(() => {
            toast.classList.remove("active");
        }, 4500);
    }
}

// Render the simulated past rides list dynamically (NEW PAGE ACTION!)
function renderPastRides() {
    const container = document.getElementById("past-rides-list-container");
    if (!container) return;
    
    container.innerHTML = ""; // Clear existing elements
    
    if (AppState.pastRides.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:40px 20px; color:#7f8c8d; font-size:14px; font-weight:600;">
            <i class="fa-solid fa-route" style="font-size:24px; margin-bottom:10px; display:block; color:#bdc3c7;"></i>
            No past rides recorded. Start practicing!
        </div>`;
        return;
    }
    
    AppState.pastRides.forEach((ride, index) => {
        const card = document.createElement("div");
        card.className = "past-ride-card ripple";
        
        // Generate Star glyphs representing driver rating
        let starsHTML = "";
        for (let i = 1; i <= 5; i++) {
            if (i <= ride.rating) {
                starsHTML += `<i class="fa-solid fa-star"></i>`;
            } else {
                starsHTML += `<i class="fa-regular fa-star"></i>`;
            }
        }
        
        // Match specific FontAwesome glyph for visual vehicle representation
        let vehicleIcon = "fa-car";
        if (ride.rideType === 'auto') vehicleIcon = "fa-motorcycle"; // Auto glyph uses motorcycle style in CSS
        if (ride.rideType === 'bike') vehicleIcon = "fa-motorcycle";
        
        card.innerHTML = `
            <div class="past-ride-header">
                <span class="past-ride-date">${ride.date}</span>
                <span class="past-ride-fare">${ride.price}</span>
            </div>
            
            <div class="past-ride-route">
                <div class="route-point start">${ride.pickup}</div>
                <div class="route-point end">${ride.destination}</div>
            </div>
            
            <div class="past-ride-details">
                <span class="past-ride-vehicle">
                    <i class="fa-solid ${vehicleIcon}"></i> ${ride.vehicle}
                </span>
                <span class="past-ride-rating">
                    ${starsHTML}
                </span>
            </div>
            
            <button class="btn-rebook ripple" data-index="${index}">
                <i class="fa-solid fa-arrow-rotate-left"></i> Book Again
            </button>
        `;
        
        container.appendChild(card);
    });
    
    // Add Click listeners to "Book Again" buttons on each past ride card (One-Button Rebooking!)
    container.querySelectorAll(".btn-rebook").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            
            const idx = parseInt(btn.getAttribute("data-index"));
            const ride = AppState.pastRides[idx];
            if (!ride) return;
            
            AudioSynth.playBeep(523.25, 'sine', 0.15, 0.1); // play click sound
            
            // Set rebook parameters dynamically
            AppState.selectedDestination = ride.destination;
            AppState.selectedRide = ride.rideType;
            AppState.selectedPrice = ride.price;
            
            // Close side menu drawer if rebooking from anywhere
            document.getElementById("side-menu-drawer").classList.remove("active");
            
            // Show Top Notification Toast confirming rebook request
            showNotificationToast(`Rebooking ride to ${ride.destination}!`);
            
            // Re-initialize ride selection immediately!
            setTimeout(() => {
                initializeRideSelection(ride.destination);
            }, 800);
        });
    });
}

// Render simulated wallet balance and transaction logs dynamically (NEW WALLET UPGRADE!)
function renderWallet() {
    const balanceDisplay = document.getElementById("wallet-balance-display");
    const paymentDesc = document.getElementById("payment-wallet-desc");
    const transactionsList = document.getElementById("wallet-transactions-list");
    
    // 1. Update wallet balance on wallet screen
    if (balanceDisplay) {
        // Red color highlighting for overdrafts/negative balance!
        if (AppState.walletBalance < 0) {
            balanceDisplay.style.color = "#ff4757";
        } else {
            balanceDisplay.style.color = "#ffffff";
        }
        balanceDisplay.textContent = `₹${AppState.walletBalance.toFixed(2)}`;
    }
    
    // 2. Update wallet balance description subtext in payment bottom sheet selector
    if (paymentDesc) {
        paymentDesc.textContent = `Prepaid wallet balance (₹${AppState.walletBalance.toFixed(2)})`;
    }
    
    // 3. Render transaction cards dynamically
    if (transactionsList) {
        transactionsList.innerHTML = ""; // Clear existing
        
        if (AppState.walletTransactions.length === 0) {
            transactionsList.innerHTML = `<div style="text-align:center; padding:20px; color:#7f8c8d; font-size:12px; font-weight:600;">
                No recent transactions.
            </div>`;
            return;
        }
        
        AppState.walletTransactions.forEach(t => {
            const card = document.createElement("div");
            card.className = "transaction-card";
            
            let colorClass = "minus";
            if (t.type === "plus") colorClass = "plus";
            
            card.innerHTML = `
                <div class="trans-details">
                    <span class="trans-title">${t.title}</span>
                    <span class="trans-date">${t.date}</span>
                </div>
                <span class="trans-amount ${colorClass}">${t.amount}</span>
            `;
            
            transactionsList.appendChild(card);
        });
    }
}
