/* ========================================
   PORTFOLIO FILTERING & ACCESSIBILITY
   ======================================== */

document.addEventListener('DOMContentLoaded', function() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterButtons.length === 0 || projectCards.length === 0) return;

    /**
     * Filter projects based on category
     */
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filterValue = this.getAttribute('data-filter');
            
            // Update button states for accessibility
            filterButtons.forEach(btn => {
                btn.classList.remove('active');
                btn.setAttribute('aria-pressed', 'false');
            });
            
            this.classList.add('active');
            this.setAttribute('aria-pressed', 'true');
            
            // Announce filter change to screen readers
            const filterLabel = this.textContent.trim();
            announceToScreenReader(`Filtering portfolio by: ${filterLabel}`);

            // Filter and animate cards
            projectCards.forEach(card => {
                const cardCategories = card.getAttribute('data-category').split(' ');
                
                if (filterValue === 'all' || cardCategories.includes(filterValue)) {
                    showCard(card);
                } else {
                    hideCard(card);
                }
            });

            // Update results count
            updateResultsCount();
        });

        // Keyboard accessibility for filter buttons
        button.addEventListener('keydown', function(e) {
            const buttons = Array.from(filterButtons);
            const currentIndex = buttons.indexOf(this);
            let targetButton = null;

            switch(e.key) {
                case 'ArrowRight':
                case 'ArrowDown':
                    e.preventDefault();
                    targetButton = buttons[(currentIndex + 1) % buttons.length];
                    break;
                case 'ArrowLeft':
                case 'ArrowUp':
                    e.preventDefault();
                    targetButton = buttons[(currentIndex - 1 + buttons.length) % buttons.length];
                    break;
            }

            if (targetButton) {
                targetButton.focus();
                targetButton.click();
            }
        });
    });

    /**
     * Show card with animation
     */
    function showCard(card) {
        card.style.display = 'block';
        card.setAttribute('tabindex', '0');
        card.style.animation = 'fadeIn 0.3s ease-in';
    }

    /**
     * Hide card with animation
     */
    function hideCard(card) {
        card.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => {
            card.style.display = 'none';
            card.setAttribute('tabindex', '-1');
        }, 300);
    }

    /**
     * Update visible results count
     */
    function updateResultsCount() {
        const visibleCards = Array.from(projectCards).filter(
            card => card.style.display !== 'none'
        ).length;

        // Announce count to screen readers
        announceToScreenReader(`${visibleCards} project(s) shown`);
    }

    /**
     * Announce to screen readers
     */
    function announceToScreenReader(message) {
        let liveRegion = document.getElementById('portfolio-announcements');
        if (!liveRegion) {
            liveRegion = document.createElement('div');
            liveRegion.id = 'portfolio-announcements';
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.setAttribute('aria-atomic', 'true');
            liveRegion.className = 'sr-only';
            document.body.appendChild(liveRegion);
        }
        
        liveRegion.textContent = message;
    }

    // Enhanced keyboard navigation for project cards
    projectCards.forEach(card => {
        card.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                const link = this.querySelector('a');
                if (link) {
                    e.preventDefault();
                    link.click();
                }
            }
        });

        // Make cards focusable
        card.setAttribute('tabindex', '0');
    });

    // Initialize project links with proper ARIA labels
    const projectLinks = document.querySelectorAll('.project-link');
    projectLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // You can add custom handling here
            console.log('Project clicked:', this.getAttribute('aria-label'));
        });
    });

    // Add animation styles dynamically
    if (!document.querySelector('style[data-animation]')) {
        const style = document.createElement('style');
        style.setAttribute('data-animation', 'true');
        style.textContent = `
            @keyframes fadeIn {
                from {
                    opacity: 0;
                    transform: translateY(10px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            @keyframes fadeOut {
                from {
                    opacity: 1;
                    transform: translateY(0);
                }
                to {
                    opacity: 0;
                    transform: translateY(10px);
                }
            }

            .focused {
                box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.3);
            }

            @media (prefers-reduced-motion: reduce) {
                .project-card {
                    animation: none !important;
                }
            }
        `;
        document.head.appendChild(style);
    }
});

/**
 * Smooth scroll to sections (with accessibility consideration)
 */
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
        section.focus();
        
        // Announce navigation to screen readers
        const heading = section.querySelector('h1, h2, h3');
        if (heading) {
            announceNavigation(`Navigated to ${heading.textContent}`);
        }
    }
}

function announceNavigation(message) {
    let liveRegion = document.getElementById('navigation-announcements');
    if (!liveRegion) {
        liveRegion = document.createElement('div');
        liveRegion.id = 'navigation-announcements';
        liveRegion.setAttribute('aria-live', 'assertive');
        liveRegion.setAttribute('aria-atomic', 'true');
        liveRegion.className = 'sr-only';
        document.body.appendChild(liveRegion);
    }
    
    liveRegion.textContent = message;
}

// Make scrolling function available globally
window.scrollToSection = scrollToSection;
