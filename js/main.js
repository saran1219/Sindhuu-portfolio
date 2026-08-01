/* ==========================================================================
   MAIN JAVASCRIPT - INTERACTIVE UI LOGIC & MODALS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // 1. PRELOADER DISMISSAL
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        preloader.style.opacity = '0';
        preloader.style.visibility = 'hidden';
      }, 500);
    });
    // Fallback timer if load event already fired
    setTimeout(() => {
      if (preloader.style.opacity !== '0') {
        preloader.style.opacity = '0';
        preloader.style.visibility = 'hidden';
      }
    }, 1500);
  }

  // 2. MOUSE CURSOR GLOW FOLLOW
  const mouseGlow = document.getElementById('mouse-glow');
  if (mouseGlow) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let currentX = mouseX;
    let currentY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function updateMouseGlow() {
      // Smooth lerp interpolation
      currentX += (mouseX - currentX) * 0.1;
      currentY += (mouseY - currentY) * 0.1;
      mouseGlow.style.left = `${currentX}px`;
      mouseGlow.style.top = `${currentY}px`;
      requestAnimationFrame(updateMouseGlow);
    }
    updateMouseGlow();
  }

  // 3. TYPEWRITER EFFECT IN HERO
  const typingElement = document.getElementById('typing-text');
  if (typingElement) {
    const roles = [
      'React.js Developer',
      'Full-Stack Web Builder',
      'Problem Solver',
      'CSE Student & Creator'
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingSpeed = 100;

    function type() {
      const currentRole = roles[roleIndex];

      if (isDeleting) {
        typingElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
        typingSpeed = 50;
      } else {
        typingElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
        typingSpeed = 100;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        typingSpeed = 2000; // Pause at end
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typingSpeed = 500; // Pause before typing next
      }

      setTimeout(type, typingSpeed);
    }
    type();
  }

  // 4. NAVBAR SCROLL EFFECT & ACTIVE LINK TRACKING
  const navbar = document.querySelector('.navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Update active nav link based on scroll position
    let currentSectionId = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSectionId}`) {
        link.classList.add('active');
      }
    });
  });

  // 5. MOBILE NAV DRAWER TOGGLE
  const mobileToggle = document.getElementById('mobile-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
    });

    // Close menu when clicking a nav link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const icon = mobileToggle.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      });
    });
  }

  // 6. SCROLL REVEAL OBSERVER & SKILL BAR ANIMATION
  // Single observer handles all reveals + skill bar triggers (fires once per element)
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('active');

      // Trigger progress bars when a skill card enters view
      if (entry.target.classList.contains('skill-category-card')) {
        entry.target.querySelectorAll('.progress-bar-fill').forEach(bar => {
          const w = bar.getAttribute('data-width');
          if (w) bar.style.width = w;
        });
      }

      revealObserver.unobserve(entry.target); // fire-once — no repeated checks
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));

  // 7. ABOUT TABS LOGIC
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const activeContent = document.getElementById(`tab-${targetTab}`);
      if (activeContent) activeContent.classList.add('active');
    });
  });

  // 8. PROJECTS FILTERING LOGIC
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card-wrapper');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || category === filterValue) {
          card.style.display = 'block';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.85)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });

  // 9. PROJECT DETAILS MODAL
  const projectModal = document.getElementById('project-modal');
  const projectModalContent = document.getElementById('project-modal-body');
  const modalCloseBtns = document.querySelectorAll('.modal-close');

  const projectData = {
    '1': {
      title: 'VenaCity — Predictive Hydrology Dashboard',
      category: 'Full Stack & Data Systems',
      image: 'assets/project1.png',
      tags: ['React.js', 'Firebase', 'Data Visualization', 'Hydrology AI'],
      description: 'A real-time flood prediction and hydrology monitoring dashboard built using React.js and Firebase. Visualizes ward-level hydrological data to significantly improve disaster response accuracy and emergency resource allocation.',
      highlights: [
        'Developed a real-time flood prediction dashboard using React.js and Firebase.',
        'Visualized ward-level data to improve disaster response accuracy and emergency coordination.',
        'Engineered responsive analytical charts and telemetry alerts for local authorities.'
      ],
      github: 'https://github.com',
      demo: 'https://demo.example.com'
    },
    '2': {
      title: 'Community Platform for Single Parents',
      category: 'Full Stack & Social Impact',
      image: 'assets/project2.png',
      tags: ['React.js', 'Node.js', 'Firebase', 'Community UX'],
      description: 'Architected a secure, supportive web platform connecting single parents with an empathetic community and shared family resources. Focused on creating an inclusive and user-friendly experience to enhance accessibility.',
      highlights: [
        'Architected a secure, supportive platform to connect single parents with a community and shared resources.',
        'Focused on creating an inclusive and user-friendly experience to enhance accessibility and engagement.',
        'Implemented real-time messaging, peer support channels, and resource directory services.'
      ],
      github: 'https://github.com',
      demo: 'https://demo.example.com'
    },
    '3': {
      title: 'Digital Fee Concession Platform',
      category: 'Full Stack & Web Systems',
      image: 'assets/project3.png',
      tags: ['React.js', 'Node.js', 'MongoDB', 'Workflow Engine'],
      description: 'A digital fee concession application platform supporting online submissions, document uploads, and real-time status tracking. Features role-based approval workflows with automated eligibility checks.',
      highlights: [
        'Developed a digital fee concession platform for online applications, document uploads, and status tracking.',
        'Implemented a role-based approval workflow with automated eligibility checks and secure document management.',
        'Streamlined the concession process by reducing paperwork and improving transparency and approval efficiency.'
      ],
      github: 'https://github.com',
      demo: 'https://demo.example.com'
    }
  };

  document.querySelectorAll('.details-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const projectId = btn.getAttribute('data-project');
      const data = projectData[projectId];
      if (data && projectModal && projectModalContent) {
        projectModalContent.innerHTML = `
          <div style="margin-bottom:1.5rem; border-radius:12px; overflow:hidden; height:260px;">
            <img src="${data.image}" alt="${data.title}" style="width:100%; height:100%; object-fit:cover;">
          </div>
          <div style="display:flex; gap:8px; margin-bottom:1rem; flex-wrap:wrap;">
            ${data.tags.map(t => `<span class="tag-pill">${t}</span>`).join('')}
          </div>
          <h2 style="font-size:2rem; margin-bottom:0.8rem;" class="gradient-text">${data.title}</h2>
          <p style="color:var(--text-muted); font-size:1.05rem; margin-bottom:1.5rem; line-height:1.7;">${data.description}</p>
          <div style="background:rgba(0,242,254,0.04); border-left:3px solid var(--accent-cyan); padding:1.2rem; border-radius:0 10px 10px 0; margin-bottom:2rem;">
            <h4 style="margin-bottom:0.6rem; color:var(--text-main);">Key Technical Achievements:</h4>
            <ul style="color:var(--text-muted); padding-left:1.2rem; font-size:0.95rem; display:flex; flex-direction:column; gap:6px;">
              ${data.highlights.map(h => `<li>${h}</li>`).join('')}
            </ul>
          </div>
          <div style="display:flex; gap:1rem;">
            <a href="${data.demo}" target="_blank" class="btn btn-primary"><i class="fas fa-external-link-alt"></i> Live Demo</a>
            <a href="${data.github}" target="_blank" class="btn btn-outline"><i class="fab fa-github"></i> GitHub Source</a>
          </div>
        `;
        projectModal.classList.add('active');
      }
    });
  });

  // Close modals
  modalCloseBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.modal-overlay').forEach(modal => modal.classList.remove('active'));
    });
  });

  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });

  // 10. RESUME PREVIEW MODAL
  const resumeModal = document.getElementById('resume-modal');
  const viewResumeBtn = document.getElementById('view-resume-btn');

  if (viewResumeBtn && resumeModal) {
    viewResumeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      resumeModal.classList.add('active');
    });
  }

  // 11. COPY EMAIL TOAST NOTIFICATION
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const email = 'sindhpvt12@gmail.com';
      navigator.clipboard.writeText(email).then(() => {
        showToast('📋 Email copied! sindhpvt12@gmail.com is ready to paste.');
      }).catch(() => {
        showToast('Direct email: sindhpvt12@gmail.com');
      });
    });
  }

  // 12. CONTACT FORM VALIDATION & SIMULATED SUBMISSION
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const messageInput = document.getElementById('message');

      // Simple validation
      [nameInput, emailInput, messageInput].forEach(input => {
        if (input) {
          const formGroup = input.closest('.form-group');
          if (!input.value.trim()) {
            formGroup.classList.add('error');
            isValid = false;
          } else {
            formGroup.classList.remove('error');
          }
        }
      });

      if (isValid) {
        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Transmitting...';

        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<i class="fas fa-check"></i> Message Sent!';
          showToast('Thank you! Your message has been transmitted successfully.');
          contactForm.reset();

          setTimeout(() => {
            submitBtn.innerHTML = originalText;
          }, 3000);
        }, 1200);
      }
    });
  }

  // Toast Helper Function
  function showToast(message) {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-bolt" style="color:var(--accent-cyan);"></i> <span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.4s ease';
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }

});
