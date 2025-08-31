import { Component, OnInit, OnDestroy, ViewChild, ElementRef, HostListener, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { WidgetBuilderService, WidgetData } from '../services/widget-builder.service';

export interface ComponentData {
  id: string;
  type: string;
  name: string;
  category: 'basic' | 'component';
  properties: any;
  html: string;
  css?: string;
  js?: string;
  position: { x: number; y: number };
  size: { width: string; height: string };
}

export interface PricingPlan {
  name: string;
  price: { monthly: number; yearly: number };
  features: { text: string; included: boolean }[];
  popular?: boolean;
  buttonText: string;
  buttonUrl: string;
}

@Component({
  selector: 'app-widget-builder',
  templateUrl: './widget-builder.component.html',
  styleUrls: ['./widget-builder.component.scss']
})
export class WidgetBuilderComponent implements OnInit, OnDestroy {
  @ViewChild('editorContainer', { static: true }) editorContainer!: ElementRef;
  @ViewChild('previewContainer', { static: true }) previewContainer!: ElementRef;
  @ViewChild('propertiesPanel', { static: false }) propertiesPanel!: ElementRef;

  // Core state
  activeTabIndex = 0;
  codeTabIndex = 0;
  isEditorLoaded = false;
  isSaving = false;
  showComponentsDropdown = false;
  showPropertiesPanel = false;
  selectedComponent: ComponentData | null = null;
  isDragging = false;
  dragOffset = { x: 0, y: 0 };
  snapToGrid = true;
  showAlignmentGuides = true;

  // Responsive design state
  currentDeviceMode: 'mobile' | 'tablet' | 'desktop' = 'desktop';
  deviceModes = [
    { name: 'Mobile', width: 375, height: 667, icon: '📱' },
    { name: 'Tablet', width: 768, height: 1024, icon: '📱' },
    { name: 'Desktop', width: 1200, height: 800, icon: '💻' }
  ];

  // Canvas state
  canvasComponents: ComponentData[] = [];
  undoStack: ComponentData[][] = [];
  redoStack: ComponentData[][] = [];
  maxUndoSteps = 50;

  // Properties panel state
  propertiesForm: FormGroup;
  currentPropertyTab = 'style';

  // Pricing state
  pricingPlans: PricingPlan[] = [
    {
      name: 'Free',
      price: { monthly: 0, yearly: 0 },
      features: [
        { text: 'Basic features', included: true },
        { text: '1 user', included: true },
        { text: 'Basic support', included: true },
        { text: 'Advanced features', included: false },
        { text: 'Priority support', included: false }
      ],
      buttonText: 'Get Started',
      buttonUrl: '#'
    },
    {
      name: 'Pro',
      price: { monthly: 29, yearly: 290 },
      features: [
        { text: 'All Free features', included: true },
        { text: 'Up to 10 users', included: true },
        { text: 'Advanced features', included: true },
        { text: 'Priority support', included: true },
        { text: 'Custom integrations', included: false }
      ],
      popular: true,
      buttonText: 'Start Free Trial',
      buttonUrl: '#'
    },
    {
      name: 'Enterprise',
      price: { monthly: 99, yearly: 990 },
      features: [
        { text: 'All Pro features', included: true },
        { text: 'Unlimited users', included: true },
        { text: 'Custom integrations', included: true },
        { text: 'Dedicated support', included: true },
        { text: 'Custom branding', included: true }
      ],
      buttonText: 'Contact Sales',
      buttonUrl: '#'
    }
  ];
  pricingBillingCycle: 'monthly' | 'yearly' = 'monthly';

  // Component definitions
  basicElements = [
    { type: 'button', name: 'Button', icon: '🔘', category: 'basic' },
    { type: 'input', name: 'Input', icon: '📝', category: 'basic' },
    { type: 'textarea', name: 'Textarea', icon: '📄', category: 'basic' },
    { type: 'checkbox', name: 'Checkbox', icon: '☑️', category: 'basic' },
    { type: 'radio', name: 'Radio', icon: '🔘', category: 'basic' },
    { type: 'select', name: 'Select', icon: '📋', category: 'basic' },
    { type: 'switch', name: 'Switch', icon: '🔀', category: 'basic' },
    { type: 'slider', name: 'Slider', icon: '🎚️', category: 'basic' },
    { type: 'progress', name: 'Progress Bar', icon: '📊', category: 'basic' },
    { type: 'badge', name: 'Badge', icon: '🏷️', category: 'basic' },
    { type: 'tooltip', name: 'Tooltip', icon: '💡', category: 'basic' },
    { type: 'modal', name: 'Modal', icon: '🪟', category: 'basic' },
    { type: 'tabs', name: 'Tabs', icon: '📑', category: 'basic' },
    { type: 'accordion', name: 'Accordion', icon: '📖', category: 'basic' },
    { type: 'alert', name: 'Alert', icon: '⚠️', category: 'basic' },
    { type: 'card', name: 'Card', icon: '🃏', category: 'basic' },
    { type: 'avatar', name: 'Avatar', icon: '👤', category: 'basic' },
    { type: 'dropdown', name: 'Dropdown', icon: '📂', category: 'basic' },
    { type: 'pagination', name: 'Pagination', icon: '📄', category: 'basic' },
    { type: 'breadcrumb', name: 'Breadcrumb', icon: '🍞', category: 'basic' }
  ];

  reusableComponents = [
    { type: 'pricing-table', name: 'Pricing Table', icon: '💰', category: 'component' },
    { type: 'testimonial-card', name: 'Testimonial Card', icon: '💬', category: 'component' },
    { type: 'product-card', name: 'Product Card', icon: '🛍️', category: 'component' },
    { type: 'hero-banner', name: 'Hero Banner', icon: '🎯', category: 'component' },
    { type: 'feature-grid', name: 'Feature Grid', icon: '⚡', category: 'component' },
    { type: 'faq-section', name: 'FAQ Section', icon: '❓', category: 'component' },
    { type: 'contact-form', name: 'Contact Form', icon: '📧', category: 'component' },
    { type: 'stats-counter', name: 'Stats Counter', icon: '📈', category: 'component' },
    { type: 'timeline', name: 'Timeline', icon: '⏰', category: 'component' },
    { type: 'steps-progress', name: 'Steps Progress', icon: '👣', category: 'component' },
    { type: 'login-form', name: 'Login Form', icon: '🔐', category: 'component' },
    { type: 'register-form', name: 'Register Form', icon: '📝', category: 'component' },
    { type: 'profile-card', name: 'Profile Card', icon: '👤', category: 'component' },
    { type: 'team-member-card', name: 'Team Member Card', icon: '👥', category: 'component' },
    { type: 'notification-toast', name: 'Notification Toast', icon: '🍞', category: 'component' },
    { type: 'sidebar-navigation', name: 'Sidebar Navigation', icon: '📋', category: 'component' },
    { type: 'footer', name: 'Footer', icon: '🦶', category: 'component' },
    { type: 'cta-section', name: 'CTA Section', icon: '🎯', category: 'component' },
    { type: 'gallery-grid', name: 'Gallery Grid', icon: '🖼️', category: 'component' },
    { type: 'blog-post-preview', name: 'Blog Post Preview', icon: '📰', category: 'component' }
  ];

  widgetForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private widgetService: WidgetBuilderService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.widgetForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      category: ['general'],
      isActive: [true]
    });

    this.propertiesForm = this.fb.group({
      // Text properties
      text: [''],
      fontSize: [16],
      fontWeight: ['normal'],
      color: ['#000000'],
      textAlign: ['left'],
      
      // Spacing properties
      marginTop: [0],
      marginRight: [0],
      marginBottom: [0],
      marginLeft: [0],
      paddingTop: [0],
      paddingRight: [0],
      paddingBottom: [0],
      paddingLeft: [0],
      marginLinked: [true],
      paddingLinked: [true],
      
      // Layout properties
      width: ['auto'],
      maxWidth: ['none'],
      height: ['auto'],
      display: ['block'],
      gap: [0],
      
      // Style properties
      backgroundColor: ['transparent'],
      borderWidth: [0],
      borderColor: ['#000000'],
      borderStyle: ['solid'],
      borderRadius: [0],
      boxShadow: ['none'],
      
      // Component-specific properties
      componentProps: this.fb.group({})
    });
  }

  ngOnInit(): void {
    this.initializeEditor();
    this.loadFromLocalStorage();
    this.setupKeyboardShortcuts();
    
    // Check if we're editing an existing widget
    this.route.queryParams.subscribe(params => {
      const editId = params['edit'];
      if (editId) {
        this.loadWidgetForEditing(editId);
      }
    });
  }

  ngOnDestroy(): void {
    this.saveToLocalStorage();
  }

  private initializeEditor(): void {
    this.isEditorLoaded = true;
    this.loadDefaultTemplate();
    this.updateCanvasSize();
  }

  private setupKeyboardShortcuts(): void {
    // Keyboard shortcuts will be handled by HostListener
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardShortcuts(event: KeyboardEvent): void {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return; // Don't handle shortcuts when typing in input fields
    }

    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const cmdOrCtrl = isMac ? event.metaKey : event.ctrlKey;

    switch (event.key) {
      case 'Delete':
        this.deleteSelectedComponent();
        break;
      case 'd':
        if (cmdOrCtrl) {
          event.preventDefault();
          this.duplicateSelectedComponent();
        }
        break;
      case 'z':
        if (cmdOrCtrl) {
          event.preventDefault();
          if (event.shiftKey) {
            this.redo();
          } else {
            this.undo();
          }
        }
        break;
      case 's':
        if (cmdOrCtrl) {
          event.preventDefault();
          this.saveWidget();
        }
        break;
      case 'Escape':
        this.deselectComponent();
        break;
    }

    // Arrow keys for nudging
    if (this.selectedComponent && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      this.nudgeComponent(event.key);
    }
  }

  // Drag and Drop functionality
  onDragStart(event: DragEvent, componentType: string): void {
    if (event.dataTransfer) {
      event.dataTransfer.setData('text/plain', componentType);
      event.dataTransfer.effectAllowed = 'copy';
      this.isDragging = true;
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'copy';
    
    const target = event.target as HTMLElement;
    if (target.classList.contains('canvas')) {
      target.classList.add('dragover');
    }
  }

  onDragLeave(event: DragEvent): void {
    const target = event.target as HTMLElement;
    if (target.classList.contains('canvas')) {
      target.classList.remove('dragover');
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging = false;
    
    const target = event.target as HTMLElement;
    if (target.classList.contains('canvas')) {
      target.classList.remove('dragover');
    }
    
    const componentType = event.dataTransfer!.getData('text/plain');
    if (componentType) {
      const rect = this.editorContainer.nativeElement.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      this.addComponent(componentType, { x, y });
      
      // Force change detection to update the view
      this.cdr.detectChanges();
    }
  }

  addComponent(type: string, position?: { x: number; y: number }): void {
    const componentData = this.createComponentData(type, position);
    this.canvasComponents.push(componentData);
    this.saveToUndoStack();
    this.renderCanvas();
    this.selectComponent(componentData);
    
    // Force change detection
    this.cdr.detectChanges();
    
    console.log('Component added:', componentData);
    console.log('Canvas components:', this.canvasComponents);
  }

  private createComponentData(type: string, position?: { x: number; y: number }): ComponentData {
    const id = `component_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const defaultPosition = position || { x: 50, y: 50 };
    
    const baseData: ComponentData = {
      id,
      type,
      name: this.getComponentName(type),
      category: this.getComponentCategory(type),
      properties: this.getDefaultProperties(type),
      html: this.getComponentHtml(type),
      position: defaultPosition,
      size: { width: 'auto', height: 'auto' }
    };

    return baseData;
  }

  private getComponentName(type: string): string {
    const allComponents = [...this.basicElements, ...this.reusableComponents];
    const component = allComponents.find(c => c.type === type);
    return component?.name || type;
  }

  private getComponentCategory(type: string): 'basic' | 'component' {
    const basicComponent = this.basicElements.find(c => c.type === type);
    return basicComponent ? 'basic' : 'component';
  }

  private getDefaultProperties(type: string): any {
    const baseProps = {
      text: 'Sample Text',
      fontSize: 16,
      fontWeight: 'normal',
      color: '#000000',
      textAlign: 'left',
      backgroundColor: 'transparent',
      borderWidth: 0,
      borderColor: '#000000',
      borderStyle: 'solid',
      borderRadius: 0,
      boxShadow: 'none',
      marginTop: 0,
      marginRight: 0,
      marginBottom: 0,
      marginLeft: 0,
      paddingTop: 0,
      paddingRight: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      width: 'auto',
      height: 'auto'
    };

    // Component-specific properties
    switch (type) {
      case 'button':
        return { ...baseProps, text: 'Click Me', backgroundColor: '#007bff', color: '#ffffff' };
      case 'input':
        return { ...baseProps, text: 'Enter text...', width: '200px' };
      case 'pricing-table':
        return { ...baseProps, plans: this.pricingPlans, billingCycle: this.pricingBillingCycle };
      default:
        return baseProps;
    }
  }

  private getComponentHtml(type: string): string {
    const templates: { [key: string]: string } = {
      'button': '<button class="component-button" data-component-id="{{id}}">{{text}}</button>',
      'input': '<input type="text" class="component-input" data-component-id="{{id}}" placeholder="{{text}}">',
      'textarea': '<textarea class="component-textarea" data-component-id="{{id}}" placeholder="{{text}}"></textarea>',
      'checkbox': '<label class="component-checkbox"><input type="checkbox" data-component-id="{{id}}">{{text}}</label>',
      'radio': '<label class="component-radio"><input type="radio" data-component-id="{{id}}">{{text}}</label>',
      'select': '<select class="component-select" data-component-id="{{id}}"><option>{{text}}</option></select>',
      'switch': '<label class="component-switch"><input type="checkbox" data-component-id="{{id}}"><span class="slider"></span>{{text}}</label>',
      'slider': '<input type="range" class="component-slider" data-component-id="{{id}}" min="0" max="100" value="50">',
      'progress': '<div class="component-progress" data-component-id="{{id}}"><div class="progress-bar" style="width: 50%"></div></div>',
      'badge': '<span class="component-badge" data-component-id="{{id}}">{{text}}</span>',
      'tooltip': '<span class="component-tooltip" data-component-id="{{id}}" title="{{text}}">Hover me</span>',
      'modal': '<div class="component-modal" data-component-id="{{id}}"><div class="modal-content">{{text}}</div></div>',
      'tabs': '<div class="component-tabs" data-component-id="{{id}}"><div class="tab-header"><button class="tab-btn active">Tab 1</button><button class="tab-btn">Tab 2</button></div><div class="tab-content">{{text}}</div></div>',
      'accordion': '<div class="component-accordion" data-component-id="{{id}}"><div class="accordion-item"><button class="accordion-header">{{text}}</button><div class="accordion-content">Content here</div></div></div>',
      'alert': '<div class="component-alert" data-component-id="{{id}}">{{text}}</div>',
      'card': '<div class="component-card" data-component-id="{{id}}"><div class="card-content">{{text}}</div></div>',
      'avatar': '<div class="component-avatar" data-component-id="{{id}}"><img src="https://via.placeholder.com/50" alt="Avatar"></div>',
      'dropdown': '<div class="component-dropdown" data-component-id="{{id}}"><button class="dropdown-btn">{{text}}</button><div class="dropdown-content"><a href="#">Option 1</a><a href="#">Option 2</a></div></div>',
      'pagination': '<div class="component-pagination" data-component-id="{{id}}"><button>1</button><button>2</button><button>3</button></div>',
      'breadcrumb': '<nav class="component-breadcrumb" data-component-id="{{id}}"><a href="#">Home</a> / <a href="#">Page</a> / <span>{{text}}</span></nav>',
      'pricing-table': this.getPricingTableHtml(),
      'testimonial-card': '<div class="component-testimonial" data-component-id="{{id}}"><div class="testimonial-content">{{text}}</div><div class="testimonial-author">- Author Name</div></div>',
      'product-card': '<div class="component-product" data-component-id="{{id}}"><img src="https://via.placeholder.com/200" alt="Product"><h3>{{text}}</h3><p class="price">$99.99</p><button>Add to Cart</button></div>',
      'hero-banner': '<div class="component-hero" data-component-id="{{id}}"><h1>{{text}}</h1><p>Hero subtitle</p><button>Get Started</button></div>',
      'feature-grid': '<div class="component-feature-grid" data-component-id="{{id}}"><div class="feature-item"><h3>Feature 1</h3><p>{{text}}</p></div><div class="feature-item"><h3>Feature 2</h3><p>Feature description</p></div></div>',
      'faq-section': '<div class="component-faq" data-component-id="{{id}}"><div class="faq-item"><h3>{{text}}</h3><p>FAQ answer</p></div></div>',
      'contact-form': '<form class="component-contact" data-component-id="{{id}}"><input type="text" placeholder="Name"><input type="email" placeholder="Email"><textarea placeholder="{{text}}"></textarea><button type="submit">Send</button></form>',
      'stats-counter': '<div class="component-stats" data-component-id="{{id}}"><div class="stat-item"><h2>1000+</h2><p>{{text}}</p></div></div>',
      'timeline': '<div class="component-timeline" data-component-id="{{id}}"><div class="timeline-item"><div class="timeline-content">{{text}}</div></div></div>',
      'steps-progress': '<div class="component-steps" data-component-id="{{id}}"><div class="step active">Step 1</div><div class="step">Step 2</div><div class="step">Step 3</div></div>',
      'login-form': '<form class="component-login" data-component-id="{{id}}"><input type="email" placeholder="Email"><input type="password" placeholder="Password"><button type="submit">{{text}}</button></form>',
      'register-form': '<form class="component-register" data-component-id="{{id}}"><input type="text" placeholder="Name"><input type="email" placeholder="Email"><input type="password" placeholder="Password"><button type="submit">{{text}}</button></form>',
      'profile-card': '<div class="component-profile" data-component-id="{{id}}"><img src="https://via.placeholder.com/100" alt="Profile"><h3>{{text}}</h3><p>Profile description</p></div>',
      'team-member-card': '<div class="component-team" data-component-id="{{id}}"><img src="https://via.placeholder.com/150" alt="Team Member"><h3>{{text}}</h3><p>Position</p><p>Description</p></div>',
      'notification-toast': '<div class="component-toast" data-component-id="{{id}}">{{text}}</div>',
      'sidebar-navigation': '<nav class="component-sidebar" data-component-id="{{id}}"><a href="#" class="nav-item">{{text}}</a><a href="#" class="nav-item">Menu Item 2</a></nav>',
      'footer': '<footer class="component-footer" data-component-id="{{id}}"><p>{{text}}</p><div class="footer-links"><a href="#">Link 1</a><a href="#">Link 2</a></div></footer>',
      'cta-section': '<div class="component-cta" data-component-id="{{id}}"><h2>{{text}}</h2><p>Call to action description</p><button>Get Started</button></div>',
      'gallery-grid': '<div class="component-gallery" data-component-id="{{id}}"><img src="https://via.placeholder.com/200" alt="Gallery"><img src="https://via.placeholder.com/200" alt="Gallery"><img src="https://via.placeholder.com/200" alt="Gallery"></div>',
      'blog-post-preview': '<article class="component-blog" data-component-id="{{id}}"><img src="https://via.placeholder.com/300x200" alt="Blog"><h3>{{text}}</h3><p>Blog excerpt...</p><a href="#">Read More</a></article>'
    };

    return templates[type] || '<div class="component-default" data-component-id="{{id}}">{{text}}</div>';
  }

  private getPricingTableHtml(): string {
    return `
      <div class="component-pricing-table" data-component-id="{{id}}">
        <div class="pricing-toggle">
          <label class="toggle-switch">
            <input type="checkbox" class="billing-toggle">
            <span class="slider"></span>
            <span class="toggle-label">Yearly (Save 20%)</span>
          </label>
        </div>
        <div class="pricing-grid">
          {{#each plans}}
            <div class="pricing-card {{#if popular}}popular{{/if}}">
              {{#if popular}}<div class="popular-badge">Most Popular</div>{{/if}}
              <h3>{{name}}</h3>
              <div class="price">
                <span class="currency">$</span>
                <span class="amount">{{price.monthly}}</span>
                <span class="period">/month</span>
              </div>
              <ul class="features">
                {{#each features}}
                  <li class="{{#if included}}included{{else}}excluded{{/if}}">
                    {{#if included}}✓{{else}}✗{{/if}} {{text}}
                  </li>
                {{/each}}
              </ul>
              <button class="cta-button">{{buttonText}}</button>
            </div>
          {{/each}}
        </div>
      </div>
    `;
  }

  // Component selection and interaction
  selectComponent(component: ComponentData): void {
    this.selectedComponent = component;
    this.showPropertiesPanel = true;
    this.loadComponentProperties(component);
    this.updateSelectionIndicators();
    this.cdr.detectChanges();
  }

  deselectComponent(): void {
    this.selectedComponent = null;
    this.showPropertiesPanel = false;
    this.updateSelectionIndicators();
    this.cdr.detectChanges();
  }

  private loadComponentProperties(component: ComponentData): void {
    this.propertiesForm.patchValue(component.properties);
  }

  // Properties panel methods
  updateComponentProperty(property: string, value: any): void {
    if (this.selectedComponent) {
      this.selectedComponent.properties[property] = value;
      this.renderCanvas();
      this.saveToUndoStack();
    }
  }

  // Helper methods for template event handling
  getInputValue(event: Event): string {
    return (event.target as HTMLInputElement)?.value || '';
  }

  getInputNumberValue(event: Event): number {
    return +(event.target as HTMLInputElement)?.value || 0;
  }

  getCheckboxValue(event: Event): boolean {
    return (event.target as HTMLInputElement)?.checked || false;
  }

  // Canvas rendering
  private renderCanvas(): void {
    if (!this.editorContainer) return;

    const canvas = this.editorContainer.nativeElement;
    canvas.innerHTML = '';

    this.canvasComponents.forEach(component => {
      const element = this.createComponentElement(component);
      canvas.appendChild(element);
    });

    // Update selection indicators
    this.updateSelectionIndicators();
  }

  private updateSelectionIndicators(): void {
    const components = this.editorContainer.nativeElement.querySelectorAll('.canvas-component');
    components.forEach((component: HTMLElement) => {
      const indicator = component.querySelector('.selection-indicator') as HTMLElement;
      if (indicator) {
        const componentId = component.getAttribute('data-component-id');
        if (this.selectedComponent && this.selectedComponent.id === componentId) {
          indicator.style.display = 'block';
        } else {
          indicator.style.display = 'none';
        }
      }
    });
  }

  private createComponentElement(component: ComponentData): HTMLElement {
    const element = document.createElement('div');
    element.className = 'canvas-component';
    element.setAttribute('data-component-id', component.id);
    element.style.position = 'absolute';
    element.style.left = `${component.position.x}px`;
    element.style.top = `${component.position.y}px`;
    element.style.width = component.size.width;
    element.style.height = component.size.height;
    element.style.minWidth = '50px';
    element.style.minHeight = '30px';
    element.style.zIndex = '1';

    // Apply component properties
    this.applyComponentStyles(element, component.properties);

    // Create wrapper for better content management
    const wrapper = document.createElement('div');
    wrapper.className = 'component-wrapper';
    wrapper.style.width = '100%';
    wrapper.style.height = '100%';
    wrapper.style.position = 'relative';
    wrapper.style.overflow = 'hidden';

    // Set inner HTML
    let html = component.html.replace(/\{\{id\}\}/g, component.id);
    Object.keys(component.properties).forEach(key => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      html = html.replace(regex, component.properties[key]);
    });
    wrapper.innerHTML = html;

    // Add selection indicator
    const selectionIndicator = document.createElement('div');
    selectionIndicator.className = 'selection-indicator';
    selectionIndicator.style.position = 'absolute';
    selectionIndicator.style.top = '0';
    selectionIndicator.style.left = '0';
    selectionIndicator.style.right = '0';
    selectionIndicator.style.bottom = '0';
    selectionIndicator.style.border = '2px solid #007bff';
    selectionIndicator.style.pointerEvents = 'none';
    selectionIndicator.style.display = 'none';
    selectionIndicator.style.zIndex = '10';

    element.appendChild(wrapper);
    element.appendChild(selectionIndicator);

    // Add event listeners
    element.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selectComponent(component);
    });

    // Show selection indicator when component is selected
    if (this.selectedComponent && this.selectedComponent.id === component.id) {
      selectionIndicator.style.display = 'block';
    }

    return element;
  }

  private applyComponentStyles(element: HTMLElement, properties: any): void {
    const styles = [
      `font-size: ${properties.fontSize}px`,
      `font-weight: ${properties.fontWeight}`,
      `color: ${properties.color}`,
      `text-align: ${properties.textAlign}`,
      `background-color: ${properties.backgroundColor}`,
      `border: ${properties.borderWidth}px ${properties.borderStyle} ${properties.borderColor}`,
      `border-radius: ${properties.borderRadius}px`,
      `box-shadow: ${properties.boxShadow}`,
      `margin: ${properties.marginTop}px ${properties.marginRight}px ${properties.marginBottom}px ${properties.marginLeft}px`,
      `padding: ${properties.paddingTop}px ${properties.paddingRight}px ${properties.paddingBottom}px ${properties.paddingLeft}px`,
      `width: ${properties.width}`,
      `height: ${properties.height}`
    ].join('; ');

    element.style.cssText += styles;
  }

  // Undo/Redo functionality
  private saveToUndoStack(): void {
    this.undoStack.push(JSON.parse(JSON.stringify(this.canvasComponents)));
    if (this.undoStack.length > this.maxUndoSteps) {
      this.undoStack.shift();
    }
    this.redoStack = []; // Clear redo stack when new action is performed
  }

  undo(): void {
    if (this.undoStack.length > 0) {
      this.redoStack.push(JSON.parse(JSON.stringify(this.canvasComponents)));
      this.canvasComponents = this.undoStack.pop()!;
      this.renderCanvas();
    }
  }

  redo(): void {
    if (this.redoStack.length > 0) {
      this.undoStack.push(JSON.parse(JSON.stringify(this.canvasComponents)));
      this.canvasComponents = this.redoStack.pop()!;
      this.renderCanvas();
    }
  }

  // Component manipulation
  deleteSelectedComponent(): void {
    if (this.selectedComponent) {
      this.canvasComponents = this.canvasComponents.filter(c => c.id !== this.selectedComponent!.id);
      this.deselectComponent();
      this.saveToUndoStack();
      this.renderCanvas();
    }
  }

  duplicateSelectedComponent(): void {
    if (this.selectedComponent) {
      const duplicated = JSON.parse(JSON.stringify(this.selectedComponent));
      duplicated.id = `component_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      duplicated.position.x += 20;
      duplicated.position.y += 20;
      this.canvasComponents.push(duplicated);
      this.saveToUndoStack();
      this.renderCanvas();
      this.selectComponent(duplicated);
    }
  }

  nudgeComponent(direction: string): void {
    if (this.selectedComponent) {
      const step = 10;
      switch (direction) {
        case 'ArrowUp':
          this.selectedComponent.position.y -= step;
          break;
        case 'ArrowDown':
          this.selectedComponent.position.y += step;
          break;
        case 'ArrowLeft':
          this.selectedComponent.position.x -= step;
          break;
        case 'ArrowRight':
          this.selectedComponent.position.x += step;
          break;
      }
      this.renderCanvas();
    }
  }

  // Local storage persistence
  private saveToLocalStorage(): void {
    const data = {
      components: this.canvasComponents,
      undoStack: this.undoStack,
      redoStack: this.redoStack,
      pricingPlans: this.pricingPlans,
      pricingBillingCycle: this.pricingBillingCycle
    };
    localStorage.setItem('widgetBuilderData', JSON.stringify(data));
  }

  private loadFromLocalStorage(): void {
    const data = localStorage.getItem('widgetBuilderData');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        this.canvasComponents = parsed.components || [];
        this.undoStack = parsed.undoStack || [];
        this.redoStack = parsed.redoStack || [];
        this.pricingPlans = parsed.pricingPlans || this.pricingPlans;
        this.pricingBillingCycle = parsed.pricingBillingCycle || 'monthly';
        this.renderCanvas();
      } catch (error) {
        console.error('Error loading from localStorage:', error);
      }
    }
  }

  // Tab navigation
  onTabChange(event: any): void {
    this.activeTabIndex = event.index;
    if (this.activeTabIndex === 1) { // Preview tab
      this.updatePreview();
    }
  }

  onNavTabClick(tabIndex: number): void {
    this.activeTabIndex = tabIndex;
    if (this.activeTabIndex === 1) { // Preview tab
      this.updatePreview();
    }
  }

  updatePreview(): void {
    if (this.previewContainer) {
      const previewElement = this.previewContainer.nativeElement;
      const fullHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>${this.getComponentStyles()}</style>
        </head>
        <body>
          ${this.getCanvasHtml()}
          <script>${this.getComponentScripts()}</script>
        </body>
        </html>
      `;
      
      previewElement.innerHTML = fullHtml;
    }
  }

  // Public methods for template access
  getCanvasHtml(): string {
    return this.editorContainer?.nativeElement?.innerHTML || '';
  }

  getComponentStyles(): string {
    return `
      /* Base styles */
      body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
      
      /* Component styles */
      .canvas-component { position: relative; }
      
      /* Button styles */
      .component-button {
        padding: 10px 20px;
        border: none;
        border-radius: 5px;
        cursor: pointer;
        transition: all 0.3s ease;
      }
      
      /* Input styles */
      .component-input, .component-textarea {
        padding: 8px 12px;
        border: 1px solid #ddd;
        border-radius: 4px;
        font-size: 14px;
      }
      
      /* Pricing table styles */
      .component-pricing-table {
        max-width: 1200px;
        margin: 0 auto;
        padding: 20px;
      }
      
      .pricing-toggle {
        text-align: center;
        margin-bottom: 30px;
      }
      
      .toggle-switch {
        position: relative;
        display: inline-block;
        width: 60px;
        height: 34px;
      }
      
      .toggle-switch input {
        opacity: 0;
        width: 0;
        height: 0;
      }
      
      .slider {
        position: absolute;
        cursor: pointer;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-color: #ccc;
        transition: .4s;
        border-radius: 34px;
      }
      
      .slider:before {
        position: absolute;
        content: "";
        height: 26px;
        width: 26px;
        left: 4px;
        bottom: 4px;
        background-color: white;
        transition: .4s;
        border-radius: 50%;
      }
      
      input:checked + .slider {
        background-color: #2196F3;
      }
      
      input:checked + .slider:before {
        transform: translateX(26px);
      }
      
      .pricing-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 20px;
      }
      
      .pricing-card {
        border: 1px solid #ddd;
        border-radius: 10px;
        padding: 30px;
        text-align: center;
        position: relative;
        transition: all 0.3s ease;
      }
      
      .pricing-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
      }
      
      .pricing-card.popular {
        border-color: #2196F3;
        transform: scale(1.05);
      }
      
      .popular-badge {
        position: absolute;
        top: -10px;
        left: 50%;
        transform: translateX(-50%);
        background: #2196F3;
        color: white;
        padding: 5px 15px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: bold;
      }
      
      .price {
        font-size: 2.5rem;
        font-weight: bold;
        margin: 20px 0;
      }
      
      .currency {
        font-size: 1.5rem;
        vertical-align: top;
      }
      
      .period {
        font-size: 1rem;
        color: #666;
        font-weight: normal;
      }
      
      .features {
        list-style: none;
        padding: 0;
        margin: 20px 0;
      }
      
      .features li {
        padding: 8px 0;
        border-bottom: 1px solid #eee;
      }
      
      .features li.included {
        color: #4CAF50;
      }
      
      .features li.excluded {
        color: #999;
        text-decoration: line-through;
      }
      
      .cta-button {
        background: #2196F3;
        color: white;
        border: none;
        padding: 12px 30px;
        border-radius: 25px;
        font-size: 16px;
        cursor: pointer;
        transition: all 0.3s ease;
        width: 100%;
      }
      
      .cta-button:hover {
        background: #1976D2;
        transform: translateY(-2px);
      }
      
      /* Responsive design */
      @media (max-width: 768px) {
        .pricing-grid {
          grid-template-columns: 1fr;
        }
        
        .pricing-card.popular {
          transform: none;
        }
      }
    `;
  }

  getComponentScripts(): string {
    return `
      // Pricing toggle functionality
      document.addEventListener('DOMContentLoaded', function() {
        const billingToggle = document.querySelector('.billing-toggle');
        if (billingToggle) {
          billingToggle.addEventListener('change', function() {
            const isYearly = this.checked;
            const prices = document.querySelectorAll('.price .amount');
            const periods = document.querySelectorAll('.price .period');
            
            prices.forEach((price, index) => {
              const monthlyPrice = [0, 29, 99][index];
              const yearlyPrice = [0, 290, 990][index];
              price.textContent = isYearly ? yearlyPrice : monthlyPrice;
            });
            
            periods.forEach(period => {
              period.textContent = isYearly ? '/year' : '/month';
            });
          });
        }
      });
    `;
  }

  // Default template
  private loadDefaultTemplate(): void {
    // Start with an empty canvas
    this.canvasComponents = [];
    this.renderCanvas();
  }

  // Save/Load widget methods
  saveWidget(): void {
    if (this.isEditorLoaded) {
      this.isSaving = true;
      
      const widgetData: WidgetData = {
        name: this.widgetForm?.value?.name || 'Unnamed Widget',
        description: this.widgetForm?.value?.description || '',
        category: this.widgetForm?.value?.category || 'general',
        isActive: this.widgetForm?.value?.isActive ?? true,
        html: this.getCanvasHtml(),
        css: this.getComponentStyles(),
        js: this.getComponentScripts(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.route.queryParams.subscribe(params => {
        const editId = params['edit'];
        
        if (editId) {
          this.widgetService.updateWidget(editId, widgetData).subscribe({
            next: (response) => {
              console.log('Widget updated successfully:', response);
              this.isSaving = false;
              alert('Widget updated successfully!');
              this.router.navigate(['/dashboard']);
            },
            error: (error) => {
              console.error('Failed to update widget:', error);
              this.isSaving = false;
              alert('Failed to update widget. Please try again.');
            }
          });
        } else {
          this.widgetService.saveWidget(widgetData).subscribe({
            next: (response) => {
              console.log('Widget saved successfully:', response);
              this.isSaving = false;
              alert('Widget saved successfully!');
              this.router.navigate(['/dashboard']);
            },
            error: (error) => {
              console.error('Failed to save widget:', error);
              this.isSaving = false;
              alert('Failed to save widget. Please try again.');
            }
          });
        }
      });
    } else {
      alert('Editor is not loaded. Please wait and try again.');
    }
  }

  private loadWidgetForEditing(widgetId: string): void {
    this.widgetService.getWidget(widgetId).subscribe({
      next: (response) => {
        const widget = response.data;
        if (widget) {
          this.widgetForm.patchValue({
            name: widget.name,
            description: widget.description,
            category: widget.category,
            isActive: widget.isActive
          });

          // Load widget content
          if (this.editorContainer) {
            this.editorContainer.nativeElement.innerHTML = widget.html;
          }
        }
      },
      error: (error) => {
        console.error('Error loading widget for editing:', error);
        alert('Failed to load widget for editing. Loading default template instead.');
        this.loadDefaultTemplate();
      }
    });
  }

  // Utility methods
  clearEditor(): void {
    this.resetCanvas();
  }

  exportWidget(): void {
    this.exportProject();
  }

  modifyWidget(): void {
    // Enable editing mode
    console.log('Modify mode enabled');
  }

  setPreviewMode(mode: string): void {
    console.log('Preview mode set to:', mode);
  }

  // Canvas click handler
  onCanvasClick(event: Event): void {
    if (event.target === this.editorContainer.nativeElement) {
      this.deselectComponent();
    }
  }

  // Trigger import file selection
  triggerImport(): void {
    const fileInput = document.getElementById('importFile') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  // Export/Import functionality
  exportProject(): void {
    const projectData = {
      components: this.canvasComponents,
      pricingPlans: this.pricingPlans,
      metadata: {
        name: this.widgetForm.value.name || 'Untitled Project',
        description: this.widgetForm.value.description || '',
        createdAt: new Date().toISOString(),
        version: '1.0.0'
      }
    };

    const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${projectData.metadata.name.replace(/\s+/g, '_')}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  importProject(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const projectData = JSON.parse(e.target?.result as string);
          this.canvasComponents = projectData.components || [];
          this.pricingPlans = projectData.pricingPlans || this.pricingPlans;
          this.renderCanvas();
          this.saveToUndoStack();
        } catch (error) {
          console.error('Error importing project:', error);
          alert('Error importing project. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
  }

  // Reset functionality
  resetCanvas(): void {
    if (confirm('Are you sure you want to reset the canvas? This action cannot be undone.')) {
      this.canvasComponents = [];
      this.undoStack = [];
      this.redoStack = [];
      this.deselectComponent();
      this.renderCanvas();
      this.saveToLocalStorage();
    }
  }

  // Pricing specific methods
  updatePricingPlan(index: number, property: string, value: any): void {
    if (this.pricingPlans[index]) {
      (this.pricingPlans[index] as any)[property] = value;
      this.renderCanvas();
    }
  }

  updatePricingPlanPrice(index: number, period: 'monthly' | 'yearly', value: number): void {
    if (this.pricingPlans[index]) {
      this.pricingPlans[index].price[period] = value;
      this.renderCanvas();
    }
  }

  togglePricingBillingCycle(): void {
    this.pricingBillingCycle = this.pricingBillingCycle === 'monthly' ? 'yearly' : 'monthly';
    this.renderCanvas();
  }

  // Responsive design methods
  setDeviceMode(mode: 'mobile' | 'tablet' | 'desktop'): void {
    this.currentDeviceMode = mode;
    this.updateCanvasSize();
    this.renderCanvas();
  }

  private updateCanvasSize(): void {
    if (!this.editorContainer) return;

    const canvas = this.editorContainer.nativeElement;
    const deviceMode = this.deviceModes.find(d => d.name.toLowerCase() === this.currentDeviceMode);
    
    if (deviceMode) {
      canvas.style.width = `${deviceMode.width}px`;
      canvas.style.height = `${deviceMode.height}px`;
      canvas.style.maxWidth = `${deviceMode.width}px`;
      canvas.style.maxHeight = `${deviceMode.height}px`;
      canvas.style.margin = '0 auto';
      canvas.style.border = '2px solid #ddd';
      canvas.style.borderRadius = '8px';
      canvas.style.overflow = 'hidden';
      canvas.style.position = 'relative';
      canvas.style.backgroundColor = '#fff';
    }
  }

  getCurrentDeviceMode(): any {
    return this.deviceModes.find(d => d.name.toLowerCase() === this.currentDeviceMode);
  }

  // Helper method for template
  setDeviceModeFromName(deviceName: string): void {
    const mode = deviceName.toLowerCase() as 'mobile' | 'tablet' | 'desktop';
    this.setDeviceMode(mode);
  }

} 