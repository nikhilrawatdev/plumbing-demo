/* ==========================================================================
   FLOWFIX PLUMBING - SECURED & OPTIMIZED JAVASCRIPT ENGINE
   Developed by NikvoraStudio Demo
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // 1. Sticky Header & Hamburger Navigation Drawer
    // ==========================================================================
    const header = document.getElementById('mainHeader');
    const hamburger = document.getElementById('hamburgerMenu');
    const mobileNav = document.getElementById('mobileNav');
    const mobileLinks = document.querySelectorAll('.mob-link');

    // Sticky Header Scroll Event
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }, { passive: true });

    // Toggle Mobile Navigation Menu
    function toggleMobileMenu() {
        const isOpen = mobileNav.classList.contains('open');
        
        hamburger.classList.toggle('active');
        mobileNav.classList.toggle('open');
        
        // Sync accessibility attributes
        hamburger.setAttribute('aria-expanded', !isOpen);
        mobileNav.setAttribute('aria-hidden', isOpen);
        
        // Locked background scroll
        if (!isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        
        // Animated hamburger bars
        const bars = hamburger.querySelectorAll('.bar');
        if (hamburger.classList.contains('active')) {
            bars[0].style.transform = 'rotate(-45deg) translate(-5px, 6px)';
            bars[1].style.opacity = '0';
            bars[2].style.transform = 'rotate(45deg) translate(-5px, -6px)';
        } else {
            bars[0].style.transform = 'none';
            bars[1].style.opacity = '1';
            bars[2].style.transform = 'none';
        }
    }

    hamburger.addEventListener('click', toggleMobileMenu);

    // Close Mobile Drawer when links are clicked
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (mobileNav.classList.contains('open')) {
                toggleMobileMenu();
            }
        });
    });

    // Close Mobile Drawer when clicking outside of it
    document.addEventListener('click', (e) => {
        if (mobileNav.classList.contains('open') && 
            !mobileNav.contains(e.target) && 
            !hamburger.contains(e.target)) {
            toggleMobileMenu();
        }
    });

    // Close Mobile Drawer with Escape key for keyboard accessibility (A11y)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
            toggleMobileMenu();
        }
    });

    // ==========================================================================
    // 2. Statistics Counter Animation
    // ==========================================================================
    const statCards = document.querySelectorAll('.stat-card[data-count]');
    
    const animateCount = (card) => {
        const target = parseInt(card.getAttribute('data-count'), 10);
        const numberElement = card.querySelector('.stat-number');
        if (!numberElement) return;
        
        let current = 0;
        const duration = 1500; // Fast 1.5 seconds animation
        const stepsCount = 60;
        const increment = Math.ceil(target / stepsCount);
        const stepTime = Math.floor(duration / stepsCount);
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                current = target;
                clearInterval(timer);
            }
            
            // Format output suffix securely using textContent
            if (target === 1000) {
                numberElement.textContent = current + '+';
            } else if (target === 98) {
                numberElement.textContent = current + '%';
            } else {
                numberElement.textContent = current + '+';
            }
        }, stepTime);
    };

    // Intersection Observer to trigger counter when visible
    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                statCards.forEach(card => animateCount(card));
                observer.unobserve(entry.target); // Trigger only once
            }
        });
    }, { threshold: 0.1 });

    const statsSection = document.getElementById('stats');
    if (statsSection) {
        statsObserver.observe(statsSection);
    }

    // ==========================================================================
    // 3. Interactive Before & After Comparison Slider
    // ==========================================================================
    const slider = document.getElementById('beforeAfterSlider');
    const afterContainer = document.getElementById('afterImageContainer');
    const handle = document.getElementById('sliderHandle');
    
    if (slider && afterContainer && handle) {
        let isDragging = false;

        const updateSliderPosition = (clientX) => {
            const rect = slider.getBoundingClientRect();
            const x = clientX - rect.left;
            let percentage = (x / rect.width) * 100;
            
            // Bound boundaries (3% to 97% to keep handler inside visible frame)
            if (percentage < 3) percentage = 3;
            if (percentage > 97) percentage = 97;
            
            handle.style.left = `${percentage}%`;
            slider.style.setProperty('--clip-pos', `${percentage}%`);
            handle.setAttribute('aria-valuenow', Math.round(percentage));
        };

        // Mouse Events
        handle.addEventListener('mousedown', () => { isDragging = true; });
        window.addEventListener('mouseup', () => { isDragging = false; });
        
        slider.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            updateSliderPosition(e.clientX);
        });

        // Touch Events (Mobile support)
        handle.addEventListener('touchstart', () => { isDragging = true; }, { passive: true });
        window.addEventListener('touchend', () => { isDragging = false; });
        
        slider.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            updateSliderPosition(e.touches[0].clientX);
        }, { passive: true });

        // Keyboard Navigation (A11y best practice)
        handle.addEventListener('keydown', (e) => {
            let percentage = parseFloat(handle.style.left) || 50;
            if (e.key === 'ArrowLeft') {
                percentage -= 5;
            } else if (e.key === 'ArrowRight') {
                percentage += 5;
            } else {
                return;
            }
            
            if (percentage < 3) percentage = 3;
            if (percentage > 97) percentage = 97;
            
            handle.style.left = `${percentage}%`;
            slider.style.setProperty('--clip-pos', `${percentage}%`);
            handle.setAttribute('aria-valuenow', Math.round(percentage));
            e.preventDefault(); // Block outer page scroll
        });

        // Center slider on initial load
        handle.style.left = '50%';
        slider.style.setProperty('--clip-pos', '50%');
    }

    // ==========================================================================
    // 4. FAQ Accordion Toggle System
    // ==========================================================================
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const toggle = item.querySelector('.faq-toggle');
        if (!toggle) return;
        
        toggle.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close all open FAQs
            faqItems.forEach(otherItem => {
                otherItem.classList.remove('active');
                const btn = otherItem.querySelector('.faq-toggle');
                if (btn) btn.setAttribute('aria-expanded', 'false');
            });
            
            // Toggle clicked FAQ
            if (!isActive) {
                item.classList.add('active');
                toggle.setAttribute('aria-expanded', 'true');
            }
        });
    });

    // ==========================================================================
    // 5. Verified Google Reviews Slider
    // ==========================================================================
    const reviewsTrack = document.getElementById('reviewsTrack');
    const dots = document.querySelectorAll('#sliderDots .dot');
    let activeReviewIndex = 0;
    let autoPlayInterval;

    if (reviewsTrack && dots.length > 0) {
        const showReview = (index) => {
            const offset = index * -100;
            reviewsTrack.style.transform = `translateX(${offset}%)`;
            
            // Toggle dots active state
            dots.forEach(dot => {
                dot.classList.remove('active');
                dot.setAttribute('aria-selected', 'false');
            });
            dots[index].classList.add('active');
            dots[index].setAttribute('aria-selected', 'true');
            activeReviewIndex = index;
        };

        dots.forEach(dot => {
            dot.addEventListener('click', (e) => {
                const index = parseInt(e.target.getAttribute('data-index'), 10);
                showReview(index);
                resetAutoPlay(); // Restart timer on manual click
            });
        });

        // Auto Play Review rotation every 5 seconds
        const startAutoPlay = () => {
            autoPlayInterval = setInterval(() => {
                let nextIndex = activeReviewIndex + 1;
                if (nextIndex >= dots.length) {
                    nextIndex = 0;
                }
                showReview(nextIndex);
            }, 5000);
        };

        const resetAutoPlay = () => {
            clearInterval(autoPlayInterval);
            startAutoPlay();
        };

        startAutoPlay();
    }

    // ==========================================================================
    // 6. Interactive Modal Booking System
    // ==========================================================================
    const bookModal = document.getElementById('bookModal');
    const modalPlanSelect = document.getElementById('modalPlan');
    const openModalBtns = document.querySelectorAll('.btn-book-modal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    
    // Set Tomorrow's date as default min date on input
    const dateInput = document.getElementById('modalDate');
    if (dateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const yyyy = tomorrow.getFullYear();
        const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const dd = String(tomorrow.getDate()).padStart(2, '0');
        dateInput.min = `${yyyy}-${mm}-${dd}`;
        dateInput.value = `${yyyy}-${mm}-${dd}`;
    }

    // Open Modal Function
    const openModal = (planName = '') => {
        if (!bookModal) return;
        bookModal.classList.add('open');
        bookModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Lock background scroll
        
        // Trap focus to modal close button
        if (closeModalBtn) closeModalBtn.focus();
        
        if (planName && modalPlanSelect) {
            // Match dropdown options with data-plan attribute
            for (let option of modalPlanSelect.options) {
                if (option.value === planName) {
                    modalPlanSelect.value = planName;
                    break;
                }
            }
        }
    };

    // Close Modal Function
    const closeModal = () => {
        if (!bookModal) return;
        bookModal.classList.remove('open');
        bookModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Release scroll
    };

    openModalBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const plan = btn.getAttribute('data-plan') || '';
            openModal(plan);
        });
    });

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }
    
    // Close modal when clicking outside card on backdrop overlay
    if (bookModal) {
        bookModal.addEventListener('click', (e) => {
            if (e.target === bookModal) {
                closeModal();
            }
        });
        
        // Escape key binding to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && bookModal.classList.contains('open')) {
                closeModal();
            }
        });
    }

    // ==========================================================================
    // 7. Toast Notification & Secure DOM Injections
    // ==========================================================================
    const toastBox = document.getElementById('toastBox');
    const toastTitle = document.getElementById('toastTitle');
    const toastDesc = document.getElementById('toastDesc');
    const toastIcon = document.getElementById('toastIcon');
    let toastTimer;

    const triggerToast = (title, message, isSuccess = true) => {
        if (!toastBox || !toastTitle || !toastDesc || !toastIcon) return;
        
        clearTimeout(toastTimer);
        
        // Inject values SECURELY using textContent to prevent HTML/JS injections (XSS)
        toastTitle.textContent = title;
        toastDesc.textContent = message;
        
        if (isSuccess) {
            toastIcon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
            toastIcon.className = 'toast-icon text-blue';
            toastBox.style.borderLeftColor = 'var(--accent-blue)';
        } else {
            toastIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
            toastIcon.className = 'toast-icon text-orange';
            toastBox.style.borderLeftColor = 'var(--accent-orange)';
        }
        
        toastBox.classList.add('active');
        
        // Fade out toast after 5 seconds
        toastTimer = setTimeout(() => {
            toastBox.classList.remove('active');
        }, 5000);
    };

    // ==========================================================================
    // 8. Secure Input Validation & Webhook Form Submissions
    // ==========================================================================
    
    // Regex Patterns for Secure Auditing
    const patterns = {
        name: /^[a-zA-Z\s\-']{2,50}$/,
        email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        phone: /^\+?[0-9\s\-\(\)\.]{7,20}$/,
        business: /^[a-zA-Z0-9\s\-',.&()]{2,60}$/,
        message: /^[\s\S]{10,2000}$/
    };

    // Field Validator function helper
    const validateField = (input, regex, emptyMessage, invalidMessage) => {
        const value = input.value.trim();
        const errSpan = document.getElementById(`err-${input.id}`);
        
        if (!value) {
            if (errSpan) {
                errSpan.textContent = emptyMessage;
                errSpan.classList.add('active');
            }
            return false;
        }
        
        if (!regex.test(value)) {
            if (errSpan) {
                errSpan.textContent = invalidMessage;
                errSpan.classList.add('active');
            }
            return false;
        }
        
        // Clear previous error
        if (errSpan) {
            errSpan.textContent = '';
            errSpan.classList.remove('active');
        }
        return true;
    };

    // Handle Contact Form Submit Integration
    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('formSubmitBtn');
            const originalBtnHtml = submitBtn.innerHTML;
            
            // Inputs Selectors
            const nameIn = document.getElementById('formName');
            const emailIn = document.getElementById('formEmail');
            const phoneIn = document.getElementById('formPhone');
            const businessIn = document.getElementById('formBusiness');
            const serviceIn = document.getElementById('formService');
            const msgIn = document.getElementById('formMessage');
            
            // Honeypot spam test
            const honeyIn = document.getElementById('formWebsite');
            if (honeyIn && honeyIn.value) {
                // Reject silently (confuses bots)
                bookingForm.reset();
                return;
            }
            
            // Validate all fields
            const isNameValid = validateField(nameIn, patterns.name, 'Full Name is required.', 'Enter a valid name (2-50 letters).');
            const isEmailValid = validateField(emailIn, patterns.email, 'Email address is required.', 'Enter a valid email address.');
            const isPhoneValid = validateField(phoneIn, patterns.phone, 'Phone number is required.', 'Enter a valid phone number.');
            const isBusinessValid = validateField(businessIn, patterns.business, 'Business Name is required. Write "Individual" for residential bookings.', 'Enter a valid business name.');
            const isMessageValid = validateField(msgIn, patterns.message, 'Project details are required.', 'Message must be at least 10 characters.');
            
            // Validate Select option
            let isServiceValid = true;
            const errService = document.getElementById('err-formService');
            if (!serviceIn.value) {
                if (errService) {
                    errService.textContent = 'Please select a service category.';
                    errService.classList.add('active');
                }
                isServiceValid = false;
            } else {
                if (errService) {
                    errService.textContent = '';
                    errService.classList.remove('active');
                }
            }
            
            if (!isNameValid || !isEmailValid || !isPhoneValid || !isBusinessValid || !isServiceValid || !isMessageValid) {
                triggerToast('Validation Error', 'Please correct the errors in the contact form.', false);
                return;
            }
            
            // Disable button during network dispatch to prevent multiple submissions
            submitBtn.disabled = true;
            submitBtn.textContent = 'Registering Dispatch...';
            
            // Webhook Configuration check
            const config = window.FLOWFIX_CONFIG || {};
            const webhookUrl = config.webhookUrl;
            
            if (!webhookUrl || !webhookUrl.startsWith('https://')) {
                // Warn about environment configuration setup
                triggerToast(
                    'Configuration Required',
                    'Make.com webhook url is empty or insecure. Please configure env.js.',
                    false
                );
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                return;
            }
            
            const payload = {
                name: nameIn.value.trim(),
                email: emailIn.value.trim(),
                phone: phoneIn.value.trim(),
                businessName: businessIn.value.trim(),
                service: serviceIn.value,
                message: msgIn.value.trim(),
                formSource: 'Footer Contact Form',
                submittedAt: new Date().toISOString()
            };
            
            try {
                const response = await fetch(webhookUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                
                if (response.ok) {
                    triggerToast(
                        'Request Dispatched!',
                        `Thank you, ${nameIn.value.trim()}. Our coordinator will call you about your "${serviceIn.value}" request within 10 minutes.`,
                        true
                    );
                    bookingForm.reset();
                } else {
                    throw new Error('Server responded with an error status');
                }
            } catch (err) {
                triggerToast(
                    'Connection Failed',
                    'Could not submit request. Please call (800) 555-FLOW directly for emergency dispatch.',
                    false
                );
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            }
        });
    }

    // Handle Modal Booking Form Submit Integration
    const modalForm = document.getElementById('modalForm');
    if (modalForm) {
        modalForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('modalSubmitBtn');
            const originalBtnHtml = submitBtn.innerHTML;
            
            // Inputs Selectors
            const planIn = document.getElementById('modalPlan');
            const nameIn = document.getElementById('modalName');
            const emailIn = document.getElementById('modalEmail');
            const phoneIn = document.getElementById('modalPhone');
            const businessIn = document.getElementById('modalBusiness');
            const dateIn = document.getElementById('modalDate');
            const detailsIn = document.getElementById('modalDetails');
            
            // Honeypot spam test
            const honeyIn = document.getElementById('modalWebsite');
            if (honeyIn && honeyIn.value) {
                modalForm.reset();
                closeModal();
                return;
            }
            
            // Validate all fields
            const isNameValid = validateField(nameIn, patterns.name, 'Full Name is required.', 'Enter a valid name (2-50 letters).');
            const isEmailValid = validateField(emailIn, patterns.email, 'Email address is required.', 'Enter a valid email address.');
            const isPhoneValid = validateField(phoneIn, patterns.phone, 'Phone number is required.', 'Enter a valid phone number.');
            const isBusinessValid = validateField(businessIn, patterns.business, 'Business Name is required. Write "Individual" for residential bookings.', 'Enter a valid business name.');
            const isDetailsValid = validateField(detailsIn, patterns.message, 'Project details are required.', 'Details must be at least 10 characters.');
            
            // Validate Date (must be in tomorrow onwards)
            let isDateValid = true;
            const errDate = document.getElementById('err-modalDate');
            if (!dateIn.value) {
                if (errDate) {
                    errDate.textContent = 'Please choose a preferred service date.';
                    errDate.classList.add('active');
                }
                isDateValid = false;
            } else {
                if (errDate) {
                    errDate.textContent = '';
                    errDate.classList.remove('active');
                }
            }
            
            if (!isNameValid || !isEmailValid || !isPhoneValid || !isBusinessValid || !isDateValid || !isDetailsValid) {
                triggerToast('Validation Error', 'Please check input entries in the booking form.', false);
                return;
            }
            
            submitBtn.disabled = true;
            submitBtn.textContent = 'Reserving Appointment...';
            
            const config = window.FLOWFIX_CONFIG || {};
            const webhookUrl = config.webhookUrl;
            
            if (!webhookUrl || !webhookUrl.startsWith('https://')) {
                triggerToast(
                    'Configuration Required',
                    'Make.com webhook url is empty or insecure. Please configure env.js.',
                    false
                );
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
                return;
            }
            
            const payload = {
                plan: planIn.value,
                name: nameIn.value.trim(),
                email: emailIn.value.trim(),
                phone: phoneIn.value.trim(),
                businessName: businessIn.value.trim(),
                preferredDate: dateIn.value,
                details: detailsIn.value.trim(),
                formSource: 'Modal Booking Overlay',
                submittedAt: new Date().toISOString()
            };
            
            try {
                const response = await fetch(webhookUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                
                if (response.ok) {
                    closeModal();
                    triggerToast(
                        'Appointment Scheduled!',
                        `Thank you, ${nameIn.value.trim()}. Your booking request for the "${planIn.value}" was received.`,
                        true
                    );
                    modalForm.reset();
                } else {
                    throw new Error('Server responded with error code');
                }
            } catch (err) {
                triggerToast(
                    'Connection Failed',
                    'Unable to send request. Call (800) 555-FLOW for immediate dispatch assistance.',
                    false
                );
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            }
        });
    }

    // Dynamic emergency arrival helper
    const updateDynamicArrivalNotice = () => {
        const dynamicTime = document.getElementById('dynamicTime');
        if (dynamicTime) {
            const now = new Date();
            const arrivalTime = new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes forward
            let hours = arrivalTime.getHours();
            let minutes = arrivalTime.getMinutes();
            const ampm = hours >= 12 ? 'PM' : 'AM';
            hours = hours % 12;
            hours = hours ? hours : 12; // 0 hour is 12
            minutes = minutes < 10 ? '0' + minutes : minutes;
            dynamicTime.textContent = `Before ${hours}:${minutes} ${ampm} (Guaranteed)`;
        }
    };
    
    updateDynamicArrivalNotice();
    setInterval(updateDynamicArrivalNotice, 60000); // Update time bounds every 1 minute
});
