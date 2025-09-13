import { AccessibilitySettings } from '../types';

class AccessibilityService {
  private readonly STORAGE_KEY = 'quiz-central-accessibility';
  
  // Default accessibility settings
  private defaultSettings: AccessibilitySettings = {
    highContrast: false,
    fontSize: 'medium',
    reducedMotion: false,
    screenReader: false,
    keyboardNavigation: true,
    focusIndicators: true,
    announceProgress: false,
    skipToContent: true
  };

  // Get accessibility settings from localStorage or use defaults
  getSettings(): AccessibilitySettings {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        return { ...this.defaultSettings, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.warn('Error loading accessibility settings:', error);
    }
    return this.defaultSettings;
  }

  // Save accessibility settings to localStorage
  saveSettings(settings: AccessibilitySettings): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(settings));
      this.applySettings(settings);
    } catch (error) {
      console.warn('Error saving accessibility settings:', error);
    }
  }

  // Apply accessibility settings to the DOM
  applySettings(settings: AccessibilitySettings): void {
    const root = document.documentElement;

    // High contrast mode
    if (settings.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Font size
    root.classList.remove('font-small', 'font-medium', 'font-large', 'font-xlarge');
    root.classList.add(`font-${settings.fontSize}`);

    // Reduced motion
    if (settings.reducedMotion) {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }

    // Focus indicators
    if (settings.focusIndicators) {
      root.classList.add('enhanced-focus');
    } else {
      root.classList.remove('enhanced-focus');
    }

    // Screen reader optimization
    if (settings.screenReader) {
      root.classList.add('screen-reader-optimized');
    } else {
      root.classList.remove('screen-reader-optimized');
    }

    // Keyboard navigation
    if (settings.keyboardNavigation) {
      root.classList.add('keyboard-navigation');
    } else {
      root.classList.remove('keyboard-navigation');
    }

    // Set CSS custom properties for consistent theming
    root.style.setProperty('--focus-ring-width', settings.focusIndicators ? '3px' : '2px');
    root.style.setProperty('--motion-duration', settings.reducedMotion ? '0ms' : '300ms');
  }

  // Initialize accessibility features
  initialize(): void {
    const settings = this.getSettings();
    this.applySettings(settings);

    // Detect user preferences from system
    this.detectSystemPreferences(settings);

    // Set up keyboard event listeners
    this.setupKeyboardNavigation();

    // Set up skip links
    this.setupSkipLinks();
  }

  // Detect system-level accessibility preferences
  private detectSystemPreferences(currentSettings: AccessibilitySettings): void {
    // Check for reduced motion preference
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (!localStorage.getItem(this.STORAGE_KEY)) {
        this.saveSettings({ ...currentSettings, reducedMotion: true });
      }
    }

    // Check for high contrast preference
    if (window.matchMedia && window.matchMedia('(prefers-contrast: high)').matches) {
      if (!localStorage.getItem(this.STORAGE_KEY)) {
        this.saveSettings({ ...currentSettings, highContrast: true });
      }
    }

    // Listen for changes in system preferences
    if (window.matchMedia) {
      const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotionQuery.addListener((e) => {
        const settings = this.getSettings();
        this.saveSettings({ ...settings, reducedMotion: e.matches });
      });

      const highContrastQuery = window.matchMedia('(prefers-contrast: high)');
      highContrastQuery.addListener((e) => {
        const settings = this.getSettings();
        this.saveSettings({ ...settings, highContrast: e.matches });
      });
    }
  }

  // Set up global keyboard navigation
  private setupKeyboardNavigation(): void {
    document.addEventListener('keydown', (event) => {
      const settings = this.getSettings();
      if (!settings.keyboardNavigation) return;

      // Skip to main content with Alt + S
      if (event.altKey && event.key === 's') {
        event.preventDefault();
        const mainContent = document.getElementById('main-content') || document.querySelector('main');
        if (mainContent) {
          mainContent.focus();
          this.announceToScreenReader('Skipped to main content');
        }
      }

      // Focus management for modals and dialogs
      if (event.key === 'Escape') {
        const activeModal = document.querySelector('[role="dialog"]:not([aria-hidden="true"])');
        if (activeModal) {
          const closeButton = activeModal.querySelector('[data-close-modal]') as HTMLElement;
          if (closeButton) {
            closeButton.click();
          }
        }
      }

      // Arrow key navigation for lists and menus
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
        const focusedElement = document.activeElement;
        if (focusedElement && focusedElement.getAttribute('role') === 'menuitem') {
          this.handleArrowNavigation(event, focusedElement as HTMLElement);
        }
      }
    });

    // Show focus indicators when using keyboard
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Tab') {
        document.body.classList.add('keyboard-focus');
      }
    });

    document.addEventListener('mousedown', () => {
      document.body.classList.remove('keyboard-focus');
    });
  }

  // Handle arrow key navigation in menus
  private handleArrowNavigation(event: KeyboardEvent, currentElement: HTMLElement): void {
    event.preventDefault();
    
    const menu = currentElement.closest('[role="menu"]');
    if (!menu) return;

    const menuItems = Array.from(menu.querySelectorAll('[role="menuitem"]')) as HTMLElement[];
    const currentIndex = menuItems.indexOf(currentElement);

    let nextIndex: number;
    
    switch (event.key) {
      case 'ArrowDown':
        nextIndex = (currentIndex + 1) % menuItems.length;
        break;
      case 'ArrowUp':
        nextIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = menuItems.length - 1;
        break;
      default:
        return;
    }

    menuItems[nextIndex].focus();
  }

  // Set up skip links for better navigation
  private setupSkipLinks(): void {
    const settings = this.getSettings();
    if (!settings.skipToContent) return;

    // Create skip link if it doesn't exist
    if (!document.getElementById('skip-to-main')) {
      const skipLink = document.createElement('a');
      skipLink.id = 'skip-to-main';
      skipLink.href = '#main-content';
      skipLink.textContent = 'Skip to main content';
      skipLink.className = 'skip-link';
      
      skipLink.addEventListener('click', (e) => {
        e.preventDefault();
        const mainContent = document.getElementById('main-content') || document.querySelector('main');
        if (mainContent) {
          mainContent.focus();
          this.announceToScreenReader('Skipped to main content');
        }
      });

      document.body.insertBefore(skipLink, document.body.firstChild);
    }
  }

  // Announce text to screen readers
  announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', priority);
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;

    document.body.appendChild(announcement);

    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }

  // Create accessible progress announcements for quizzes
  announceQuizProgress(currentQuestion: number, totalQuestions: number, questionTitle?: string): void {
    const settings = this.getSettings();
    if (!settings.announceProgress) return;

    const message = questionTitle 
      ? `Question ${currentQuestion} of ${totalQuestions}: ${questionTitle}`
      : `Question ${currentQuestion} of ${totalQuestions}`;
    
    this.announceToScreenReader(message, 'polite');
  }

  // Create accessible timer announcements
  announceTimeRemaining(timeRemaining: number, urgency: 'normal' | 'warning' | 'critical' = 'normal'): void {
    const settings = this.getSettings();
    if (!settings.announceProgress) return;

    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    
    let message = '';
    let priority: 'polite' | 'assertive' = 'polite';

    if (urgency === 'critical') {
      message = `Critical: ${seconds} seconds remaining`;
      priority = 'assertive';
    } else if (urgency === 'warning') {
      message = `Warning: ${minutes} minute${minutes !== 1 ? 's' : ''} remaining`;
      priority = 'assertive';
    } else if (minutes > 0) {
      message = `${minutes} minute${minutes !== 1 ? 's' : ''} and ${seconds} seconds remaining`;
    } else {
      message = `${seconds} seconds remaining`;
    }

    this.announceToScreenReader(message, priority);
  }

  // Focus management utilities
  trapFocusInElement(element: HTMLElement): () => void {
    const focusableElements = element.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    ) as NodeListOf<HTMLElement>;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    element.addEventListener('keydown', handleTabKey);

    // Return cleanup function
    return () => {
      element.removeEventListener('keydown', handleTabKey);
    };
  }

  // Generate accessible labels for form inputs
  generateAccessibleLabel(
    inputId: string, 
    labelText: string, 
    required: boolean = false,
    helpText?: string
  ): void {
    const input = document.getElementById(inputId);
    if (!input) return;

    // Set accessible name
    const labelId = `${inputId}-label`;
    const helpTextId = helpText ? `${inputId}-help` : undefined;
    
    let describedBy = input.getAttribute('aria-describedby') || '';
    if (helpTextId) {
      describedBy = describedBy ? `${describedBy} ${helpTextId}` : helpTextId;
    }

    input.setAttribute('aria-labelledby', labelId);
    if (describedBy) {
      input.setAttribute('aria-describedby', describedBy);
    }
    if (required) {
      input.setAttribute('aria-required', 'true');
    }
  }

  // Get font size multiplier for current setting
  getFontSizeMultiplier(): number {
    const settings = this.getSettings();
    const multipliers = {
      small: 0.875,
      medium: 1,
      large: 1.25,
      xlarge: 1.5
    };
    return multipliers[settings.fontSize];
  }

  // Check if high contrast is enabled
  isHighContrast(): boolean {
    return this.getSettings().highContrast;
  }

  // Check if reduced motion is enabled
  isReducedMotion(): boolean {
    return this.getSettings().reducedMotion;
  }

  // Update a single setting
  updateSetting<K extends keyof AccessibilitySettings>(
    key: K, 
    value: AccessibilitySettings[K]
  ): void {
    const currentSettings = this.getSettings();
    this.saveSettings({ ...currentSettings, [key]: value });
  }
}

export const accessibilityService = new AccessibilityService();