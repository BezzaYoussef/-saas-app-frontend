import { Component, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { WidgetBuilderService, WidgetData } from './@features/widget-builder/services/widget-builder.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// Declare VvvebJs types for TypeScript
declare global {
  interface Window {
    Vvveb?: {
      Builder?: any;
      [key: string]: any;
    };
  }
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'saas';
  
  // Widget Builder properties
  showWidgetBuilder = false;
  activeTab = 'design';
  codeTab = 'html';
  currentHtml = '';
  currentCss = '';
  currentJs = '';
  
  // Widget metadata
  widgetName = '';
  widgetCategory = 'General';
  widgetStatus = 'Draft';
  
  // Drag and Drop properties
  draggedElement: any = null;
  dropZones: string[] = ['editorContainer', 'previewContainer'];
  isDragging = false;
  dragOffset = { x: 0, y: 0 };
  
  // Widget management properties
  widgets: any[] = [];
  editingWidget: any = null;
  isEditing = false;
  isSaving = false; // Add this flag to prevent duplicate saves

  @ViewChild('editorContainer', { static: false }) editorContainer!: ElementRef;
  @ViewChild('previewContainer', { static: false }) previewContainer!: ElementRef;

  constructor(
    private router: Router,
    private widgetService: WidgetBuilderService,
    private sanitizer: DomSanitizer
  ) {}

  // Safe pipe method
  safeHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html);
  }

  testNavigation(): void {
    console.log('Test navigation clicked!');
    alert('Navigation test - check console for logs');
  }

  saveWidget(): void {
    if (this.isSaving) {
      console.log('Already saving, please wait...');
      return;
    }

    if (!this.widgetName || this.widgetName.trim() === '') {
      alert('Please enter a widget name');
      return;
    }

    // Check if we're in edit mode
    if (this.isEditing && this.editingWidget) {
      console.log('In edit mode, calling updateWidget instead');
      this.updateWidget();
      return;
    }

    this.isSaving = true;
    console.log('Starting save process...');

    const widgetData: WidgetData = {
      name: this.widgetName.trim(),
      category: this.widgetCategory || 'General',
      html: this.currentHtml || '',
      css: this.currentCss || '',
      js: this.currentJs || '',
      isActive: true
    };

    console.log('Saving widget:', widgetData);

    this.widgetService.saveWidget(widgetData).subscribe({
      next: (response) => {
        console.log('Widget saved successfully:', response);
        alert('Widget saved successfully!');
        
        // Clear form
        this.widgetName = '';
        this.widgetCategory = 'General';
        this.currentHtml = '';
        this.currentCss = '';
        this.currentJs = '';
        
        // Reset editing state
        this.isEditing = false;
        this.editingWidget = null;
        
        // Reload widgets and switch to database tab
        this.loadWidgetsFromBackend();
        this.activeTab = 'database';
        this.isSaving = false;
      },
      error: (error) => {
        console.error('Failed to save widget:', error);
        alert('Failed to save widget. Check console for details.');
        this.isSaving = false;
      }
    });
  }

  loadPricingExample(): void {
    this.currentHtml = this.getPricingHTML();
    this.currentCss = this.getPricingCSS();
    this.currentJs = this.getPricingJS();
    this.activeTab = 'code';
    console.log('Pricing example loaded!');
    
    // Update preview after a short delay to ensure DOM is ready
    setTimeout(() => {
      this.updatePreview();
    }, 100);
  }

  loadSimpleTestWidget(): void {
    this.currentHtml = `
      <div style="padding: 20px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; min-height: 200px; border-radius: 8px;">
        <h1>🎉 Test Widget Works!</h1>
        <p>This is a simple test widget to verify the preview is working.</p>
        <button onclick="alert('Button clicked!')" style="padding: 10px 20px; background: white; color: #667eea; border: none; border-radius: 5px; cursor: pointer; margin-top: 10px;">
          Click Me!
        </button>
      </div>
    `;
    this.currentCss = `
      body { 
        margin: 0; 
        font-family: Arial, sans-serif; 
        padding: 20px;
      }
      button:hover { 
        background: #f0f0f0 !important; 
        transform: translateY(-2px);
        transition: all 0.3s ease;
      }
    `;
    this.currentJs = `
      console.log('Test widget loaded!');
    `;
    this.activeTab = 'preview';
    console.log('Simple test widget loaded!');
    
    // Update preview immediately
    setTimeout(() => {
      this.updatePreview();
    }, 200);
  }

  testPreview(): void {
    console.log('Testing preview functionality...');
    console.log('Current HTML:', this.currentHtml);
    console.log('Current CSS:', this.currentCss);
    console.log('Current JS:', this.currentJs);
    console.log('Active tab:', this.activeTab);
    console.log('Preview container:', this.previewContainer);
    
    // Force update preview
    this.updatePreview();
    
    alert('Preview test completed. Check console for details.');
  }

  loadDemoWidget(): void {
    this.widgetName = 'Demo Pricing Widget';
    this.widgetCategory = 'Pricing';
    this.widgetStatus = 'Active';
    
    // Simple, guaranteed-to-work demo widget
    this.currentHtml = `
      <div style="padding: 20px; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; min-height: 300px; border-radius: 12px;">
        <h1 style="font-size: 2.5rem; margin-bottom: 1rem;">🎉 Demo Widget Works!</h1>
        <p style="font-size: 1.2rem; margin-bottom: 2rem;">This is a simple demo widget to test the preview functionality.</p>
        
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 2rem;">
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
            <h3 style="margin-bottom: 10px;">Basic Plan</h3>
            <p style="font-size: 2rem; font-weight: bold; margin-bottom: 10px;">$29</p>
            <p style="margin-bottom: 15px;">Perfect for small projects</p>
            <button onclick="alert('Basic plan selected!')" style="padding: 10px 20px; background: white; color: #667eea; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">Get Started</button>
          </div>
          
          <div style="background: rgba(255,255,255,0.2); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px); border: 2px solid white;">
            <h3 style="margin-bottom: 10px;">Pro Plan</h3>
            <p style="font-size: 2rem; font-weight: bold; margin-bottom: 10px;">$79</p>
            <p style="margin-bottom: 15px;">Best for growing businesses</p>
            <button onclick="alert('Pro plan selected!')" style="padding: 10px 20px; background: white; color: #667eea; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">Get Started</button>
          </div>
          
          <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 8px; backdrop-filter: blur(10px);">
            <h3 style="margin-bottom: 10px;">Enterprise</h3>
            <p style="font-size: 2rem; font-weight: bold; margin-bottom: 10px;">$199</p>
            <p style="margin-bottom: 15px;">For large organizations</p>
            <button onclick="alert('Enterprise plan selected!')" style="padding: 10px 20px; background: white; color: #667eea; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">Contact Sales</button>
          </div>
        </div>
      </div>
    `;
    
    this.currentCss = `
      /* Simple CSS that will definitely work */
      body {
        margin: 0;
        padding: 20px;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background: #f8fafc;
      }
      
      button:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        transition: all 0.3s ease;
      }
      
      @media (max-width: 768px) {
        div[style*="grid-template-columns"] {
          grid-template-columns: 1fr !important;
        }
      }
    `;
    
    this.currentJs = `
      console.log('Demo widget loaded successfully!');
      
      // Add some interactive functionality
      document.addEventListener('DOMContentLoaded', function() {
        console.log('Demo widget DOM ready!');
      });
    `;
    
    console.log('Simple demo widget loaded!');
    console.log('Current HTML length:', this.currentHtml.length);
    console.log('Current CSS length:', this.currentCss.length);
    console.log('Current JS length:', this.currentJs.length);
    
    // Switch to preview tab first
    this.activeTab = 'preview';
    console.log('Switched to preview tab');
    
    // Update preview after a longer delay to ensure DOM is ready
    setTimeout(() => {
      console.log('Updating preview for demo widget...');
      this.updatePreview();
    }, 500);
  }

  loadPricingPackagesTest(): void {
    this.widgetName = 'Pricing Packages Widget';
    this.widgetCategory = 'Pricing';
    this.widgetStatus = 'Active';
    
    // Comprehensive pricing packages widget
    this.currentHtml = `
      <div class="pricing-packages-widget">
        <div class="pricing-header">
          <h1 class="main-title">Choose Your Perfect Plan</h1>
          <p class="subtitle">Start your journey with our flexible pricing options</p>
          <div class="billing-toggle">
            <span class="toggle-label">Monthly</span>
            <label class="switch">
              <input type="checkbox" id="billingToggle" onchange="toggleBilling()">
              <span class="slider round"></span>
            </label>
            <span class="toggle-label">Yearly <span class="save-badge">Save 20%</span></span>
          </div>
        </div>
        
        <div class="pricing-grid">
          <!-- Starter Plan -->
          <div class="pricing-card starter">
            <div class="card-header">
              <h3 class="plan-name">Starter</h3>
              <p class="plan-description">Perfect for small projects and startups</p>
              <div class="price-container">
                <span class="currency">$</span>
                <span class="price monthly">29</span>
                <span class="price yearly" style="display: none;">23</span>
                <span class="period">/month</span>
              </div>
            </div>
            
            <div class="card-features">
              <ul>
                <li><i class="fas fa-check"></i> Up to 5 projects</li>
                <li><i class="fas fa-check"></i> 10GB storage</li>
                <li><i class="fas fa-check"></i> Basic analytics</li>
                <li><i class="fas fa-check"></i> Email support</li>
                <li><i class="fas fa-check"></i> Mobile app access</li>
              </ul>
            </div>
            
            <div class="card-action">
              <button class="btn-primary" onclick="selectPlan('starter')">Get Started</button>
            </div>
          </div>

          <!-- Professional Plan -->
          <div class="pricing-card professional featured">
            <div class="popular-badge">Most Popular</div>
            <div class="card-header">
              <h3 class="plan-name">Professional</h3>
              <p class="plan-description">Best for growing businesses and teams</p>
              <div class="price-container">
                <span class="currency">$</span>
                <span class="price monthly">79</span>
                <span class="price yearly" style="display: none;">63</span>
                <span class="period">/month</span>
              </div>
            </div>
            
            <div class="card-features">
              <ul>
                <li><i class="fas fa-check"></i> Up to 25 projects</li>
                <li><i class="fas fa-check"></i> 100GB storage</li>
                <li><i class="fas fa-check"></i> Advanced analytics</li>
                <li><i class="fas fa-check"></i> Priority support</li>
                <li><i class="fas fa-check"></i> Team collaboration</li>
                <li><i class="fas fa-check"></i> API access</li>
                <li><i class="fas fa-check"></i> Custom integrations</li>
              </ul>
            </div>
            
            <div class="card-action">
              <button class="btn-primary" onclick="selectPlan('professional')">Get Started</button>
            </div>
          </div>

          <!-- Enterprise Plan -->
          <div class="pricing-card enterprise">
            <div class="card-header">
              <h3 class="plan-name">Enterprise</h3>
              <p class="plan-description">For large organizations with custom needs</p>
              <div class="price-container">
                <span class="currency">$</span>
                <span class="price monthly">199</span>
                <span class="price yearly" style="display: none;">159</span>
                <span class="period">/month</span>
              </div>
            </div>
            
            <div class="card-features">
              <ul>
                <li><i class="fas fa-check"></i> Unlimited projects</li>
                <li><i class="fas fa-check"></i> 1TB storage</li>
                <li><i class="fas fa-check"></i> Advanced analytics</li>
                <li><i class="fas fa-check"></i> 24/7 phone support</li>
                <li><i class="fas fa-check"></i> Dedicated account manager</li>
                <li><i class="fas fa-check"></i> Custom branding</li>
                <li><i class="fas fa-check"></i> SSO integration</li>
                <li><i class="fas fa-check"></i> Advanced security</li>
              </ul>
            </div>
            
            <div class="card-action">
              <button class="btn-primary" onclick="selectPlan('enterprise')">Contact Sales</button>
            </div>
          </div>
        </div>

        <div class="pricing-footer">
          <p>All plans include a 14-day free trial. No credit card required.</p>
          <p>Need a custom plan? <a href="#" onclick="contactSales()">Contact our sales team</a></p>
        </div>
      </div>
    `;
    
    this.currentCss = `
      .pricing-packages-widget {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        max-width: 1200px;
        margin: 0 auto;
        padding: 40px 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        min-height: 100vh;
        color: white;
      }

      .pricing-header {
        text-align: center;
        margin-bottom: 60px;
      }

      .main-title {
        font-size: 3rem;
        font-weight: 700;
        margin-bottom: 16px;
        background: linear-gradient(45deg, #fff, #f0f0f0);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .subtitle {
        font-size: 1.25rem;
        opacity: 0.9;
        margin-bottom: 40px;
      }

      .billing-toggle {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        margin-bottom: 20px;
      }

      .toggle-label {
        font-weight: 500;
        font-size: 1.1rem;
      }

      .save-badge {
        background: #10b981;
        color: white;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 0.8rem;
        margin-left: 8px;
      }

      .switch {
        position: relative;
        display: inline-block;
        width: 60px;
        height: 34px;
      }

      .switch input {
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
        background-color: rgba(255,255,255,0.2);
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
        background-color: #10b981;
      }

      input:checked + .slider:before {
        transform: translateX(26px);
      }

      .pricing-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 30px;
        margin-bottom: 40px;
      }

      .pricing-card {
        background: rgba(255,255,255,0.1);
        border-radius: 20px;
        padding: 40px 30px;
        position: relative;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255,255,255,0.2);
        transition: all 0.3s ease;
      }

      .pricing-card:hover {
        transform: translateY(-10px);
        box-shadow: 0 20px 40px rgba(0,0,0,0.3);
      }

      .pricing-card.featured {
        background: rgba(255,255,255,0.2);
        border: 2px solid #10b981;
        transform: scale(1.05);
      }

      .popular-badge {
        position: absolute;
        top: -15px;
        left: 50%;
        transform: translateX(-50%);
        background: #10b981;
        color: white;
        padding: 8px 20px;
        border-radius: 20px;
        font-weight: 600;
        font-size: 0.9rem;
      }

      .card-header {
        text-align: center;
        margin-bottom: 30px;
      }

      .plan-name {
        font-size: 1.8rem;
        font-weight: 700;
        margin-bottom: 8px;
      }

      .plan-description {
        opacity: 0.8;
        margin-bottom: 20px;
        font-size: 1rem;
      }

      .price-container {
        display: flex;
        align-items: baseline;
        justify-content: center;
        gap: 4px;
      }

      .currency {
        font-size: 1.5rem;
        font-weight: 600;
      }

      .price {
        font-size: 3.5rem;
        font-weight: 700;
        line-height: 1;
      }

      .period {
        font-size: 1.1rem;
        opacity: 0.8;
      }

      .card-features {
        margin-bottom: 30px;
      }

      .card-features ul {
        list-style: none;
        padding: 0;
        margin: 0;
      }

      .card-features li {
        padding: 12px 0;
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 1rem;
      }

      .card-features i {
        color: #10b981;
        font-size: 1.1rem;
        width: 20px;
      }

      .card-action {
        text-align: center;
      }

      .btn-primary {
        background: linear-gradient(45deg, #10b981, #059669);
        color: white;
        border: none;
        padding: 16px 32px;
        border-radius: 12px;
        font-size: 1.1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        width: 100%;
      }

      .btn-primary:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(16, 185, 129, 0.4);
      }

      .pricing-footer {
        text-align: center;
        opacity: 0.8;
        font-size: 1rem;
      }

      .pricing-footer a {
        color: #10b981;
        text-decoration: none;
        font-weight: 600;
      }

      .pricing-footer a:hover {
        text-decoration: underline;
      }

      @media (max-width: 768px) {
        .main-title {
          font-size: 2rem;
        }
        
        .pricing-grid {
          grid-template-columns: 1fr;
          gap: 20px;
        }
        
        .pricing-card.featured {
          transform: none;
        }
        
        .pricing-card {
          padding: 30px 20px;
        }
      }
    `;
    
    this.currentJs = `
      // Billing toggle functionality
      function toggleBilling() {
        const toggle = document.getElementById('billingToggle');
        const monthlyPrices = document.querySelectorAll('.price.monthly');
        const yearlyPrices = document.querySelectorAll('.price.yearly');
        
        if (toggle.checked) {
          // Show yearly prices
          monthlyPrices.forEach(price => price.style.display = 'none');
          yearlyPrices.forEach(price => price.style.display = 'inline');
        } else {
          // Show monthly prices
          monthlyPrices.forEach(price => price.style.display = 'inline');
          yearlyPrices.forEach(price => price.style.display = 'none');
        }
      }

      // Plan selection functionality
      function selectPlan(plan) {
        const planNames = {
          'starter': 'Starter',
          'professional': 'Professional', 
          'enterprise': 'Enterprise'
        };
        
        const planName = planNames[plan];
        const billingToggle = document.getElementById('billingToggle');
        const billingType = billingToggle.checked ? 'yearly' : 'monthly';
        
        alert(\`Selected \${planName} plan (\${billingType} billing)\\n\\nThis would typically redirect to a checkout page or contact form.\`);
        console.log(\`Plan selected: \${planName} (\${billingType})\`);
        
        // Simulate analytics tracking
        console.log(\`Analytics: User selected \${planName} plan\`);
      }

      // Contact sales functionality
      function contactSales() {
        alert('Contact Sales\\n\\nThis would typically open a contact form or redirect to a sales page.');
        console.log('Contact sales clicked');
      }

      // Initialize the widget
      document.addEventListener('DOMContentLoaded', function() {
        console.log('Pricing packages widget loaded successfully!');
        
        // Add some interactive effects
        const cards = document.querySelectorAll('.pricing-card');
        cards.forEach(card => {
          card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
          });
          
          card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
          });
        });
      });

      console.log('Pricing packages widget JavaScript loaded!');
    `;
    
    // Switch to preview tab and update
    this.activeTab = 'preview';
    console.log('Pricing packages test loaded!');
    
    // Update preview after a delay to ensure DOM is ready
    setTimeout(() => {
      console.log('Updating preview for pricing packages...');
      this.updatePreview();
    }, 500);
  }

  copyCode(): void {
    const codeToCopy = this.codeTab === 'html' ? this.currentHtml : 
                      this.codeTab === 'css' ? this.currentCss : this.currentJs;
    
    navigator.clipboard.writeText(codeToCopy).then(() => {
      alert('Code copied to clipboard!');
    }).catch(() => {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = codeToCopy;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Code copied to clipboard!');
    });
  }

  clearWidget(): void {
    console.log('Clearing widget...');
    this.currentHtml = '';
    this.currentCss = '';
    this.currentJs = '';
    alert('Widget cleared!');
  }

  exportWidget(): void {
    console.log('Exporting widget...');
    const widgetCode = `
HTML:
${this.currentHtml}

CSS:
${this.currentCss}

JavaScript:
${this.currentJs}
    `;
    alert('Widget exported! Check console for code.');
    console.log(widgetCode);
  }

  loadWidgetsFromBackend(): void {
    console.log('Loading widgets from backend...');
    this.widgetService.getWidgets().subscribe({
      next: (response) => {
        console.log('Widgets loaded:', response);
        if (response.data && response.data.length > 0) {
          // Ensure each widget has an id field
          this.widgets = response.data.map((widget: any) => {
            // Handle different possible id field names
            if (!widget.id && widget._id) {
              widget.id = widget._id;
            }
            // Ensure all required fields exist
            return {
              id: widget.id || widget._id,
              name: widget.name || 'Untitled Widget',
              category: widget.category || 'General',
              html: widget.html || '',
              css: widget.css || '',
              js: widget.js || '',
              isActive: widget.isActive !== undefined ? widget.isActive : true,
              createdAt: widget.createdAt || new Date(),
              updatedAt: widget.updatedAt || new Date()
            };
          });
          console.log('Processed widgets:', this.widgets);
        } else {
          this.widgets = [];
          console.log('No widgets found in database');
        }
      },
      error: (error) => {
        console.error('Failed to load widgets:', error);
        alert('Failed to load widgets. Check console for details.');
      }
    });
  }

  getWidgetStats(): void {
    console.log('Getting widget statistics...');
    this.widgetService.getWidgetStats().subscribe({
      next: (response) => {
        console.log('Widget stats:', response);
        alert(`Widget Statistics:\nTotal: ${response.total}\nActive: ${response.active}\nCategories: ${response.categories.join(', ')}`);
      },
      error: (error) => {
        console.error('Failed to get widget stats:', error);
        alert('Failed to get widget statistics.');
      }
    });
  }

  debugPreview(): void {
    console.log('Debugging preview...');
    console.log('Current HTML:', this.currentHtml);
    console.log('Current CSS:', this.currentCss);
    console.log('Current JS:', this.currentJs);
    console.log('Preview container:', this.previewContainer);
    
    if (this.previewContainer) {
      console.log('Preview container element:', this.previewContainer.nativeElement);
    }
    
    // Force update preview
    this.updatePreview();
    
    alert('Debug info logged to console. Check browser console (F12) for details.');
  }

  closeModal(): void {
    console.log('Closing modal...');
    this.showWidgetBuilder = false;
  }

  preventModalClose(event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    console.log('Modal click prevented from closing');
  }

  ensureModalStaysOpen(): void {
    // Force the modal to stay open
    this.showWidgetBuilder = true;
    console.log('Ensuring modal stays open');
  }

  forcePreviewTest(): void {
    console.log('=== FORCE PREVIEW TEST ===');
    console.log('Active tab:', this.activeTab);
    console.log('Current HTML:', this.currentHtml);
    
    // Set some test content
    this.currentHtml = '<div style="padding: 20px; background: red; color: white; text-align: center;"><h1>FORCE TEST WORKS!</h1><p>This is a force test to verify preview functionality.</p></div>';
    this.currentCss = 'body { margin: 0; font-family: Arial; }';
    this.currentJs = 'console.log("Force test JS loaded!");';
    
    // Force switch to preview tab
    this.activeTab = 'preview';
    console.log('Forced switch to preview tab');
    
    // Wait and try to update preview
    setTimeout(() => {
      console.log('Attempting force preview update...');
      this.updatePreview();
    }, 1000);
  }

  // Drag and Drop Methods
  onDragStart(event: DragEvent, elementType: string): void {
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/html', this.getDragElementHTML(elementType));
      
      this.draggedElement = {
        type: elementType,
        html: this.getDragElementHTML(elementType),
        css: this.getDragElementCSS(elementType),
        js: this.getDragElementJS(elementType)
      };
      
      this.isDragging = true;
      
      // Add visual feedback
      const target = event.target as HTMLElement;
      if (target) {
        target.classList.add('dragging');
      }
      
      console.log('Started dragging:', elementType);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'move';
    
    // Add visual feedback to drop zone
    const target = event.currentTarget as HTMLElement;
    if (target) {
      target.classList.add('dragover');
    }
  }

  onDrop(event: DragEvent, targetZone: string): void {
    event.preventDefault();
    
    // Remove visual feedback
    const target = event.currentTarget as HTMLElement;
    if (target) {
      target.classList.remove('dragover');
    }
    
    if (this.draggedElement && this.draggedElement.html) {
      console.log('Dropped element into:', targetZone);
      
      // Add the dragged element to the current HTML
      if (targetZone === 'editorContainer') {
        this.currentHtml += this.draggedElement.html;
        this.currentCss += this.draggedElement.css;
        this.currentJs += this.draggedElement.js;
        
        // Update the editor if VvvebJs is initialized
        this.updateEditorContent();
        
        console.log('Element added to editor');
      } else if (targetZone === 'previewContainer') {
        // For preview, we just update the preview
        this.currentHtml += this.draggedElement.html;
        this.currentCss += this.draggedElement.css;
        this.currentJs += this.draggedElement.js;
        
        this.updatePreview();
        console.log('Element added to preview');
      }
    }
    
    this.isDragging = false;
    this.draggedElement = null;
  }

  onDragEnd(event: DragEvent): void {
    // Remove visual feedback
    const target = event.target as HTMLElement;
    if (target) {
      target.classList.remove('dragging');
    }
    
    this.isDragging = false;
    this.draggedElement = null;
    console.log('Drag ended');
  }

  // Helper methods for drag elements
  getDragElementHTML(type: string): string {
    switch (type) {
      case 'button':
        return '<button class="btn-primary" style="padding: 12px 24px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-weight: 500;">Click Me</button>';
      
      case 'text':
        return '<p style="color: #374151; line-height: 1.6; margin: 16px 0;">This is a sample text paragraph. You can edit this content to add your own text.</p>';
      
      case 'image':
        return '<img src="https://via.placeholder.com/300x200/3b82f6/ffffff?text=Sample+Image" alt="Sample Image" style="max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">';
      
      case 'div':
        return '<div style="padding: 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; margin: 16px 0;"><p>This is a container div. You can add any content inside.</p></div>';
      
      case 'heading':
        return '<h2 style="color: #1f2937; font-size: 1.875rem; font-weight: 600; margin: 24px 0 16px 0;">Sample Heading</h2>';
      
      case 'card':
        return '<div style="background: white; border-radius: 12px; padding: 24px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0;"><h3 style="margin: 0 0 12px 0; color: #1f2937;">Card Title</h3><p style="color: #6b7280; margin: 0;">This is a sample card component with title and content.</p></div>';
      
      case 'form':
        return '<form style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);"><input type="text" placeholder="Enter your name" style="width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 6px; margin-bottom: 12px;"><button type="submit" style="background: #3b82f6; color: white; padding: 12px 24px; border: none; border-radius: 6px; cursor: pointer;">Submit</button></form>';
      
      case 'pricing':
        return '<div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; border-radius: 12px; text-align: center;"><h2 style="margin: 0 0 16px 0;">Pricing Widget</h2><p style="margin: 0; opacity: 0.9;">Complete pricing component with plans and features.</p></div>';
      
      case 'navigation':
        return '<nav style="background: #1f2937; padding: 16px; border-radius: 8px;"><ul style="list-style: none; margin: 0; padding: 0; display: flex; gap: 24px;"><li><a href="#" style="color: white; text-decoration: none;">Home</a></li><li><a href="#" style="color: white; text-decoration: none;">About</a></li><li><a href="#" style="color: white; text-decoration: none;">Contact</a></li></ul></nav>';
      
      case 'footer':
        return '<footer style="background: #374151; color: white; padding: 32px; border-radius: 8px; text-align: center;"><p style="margin: 0;">© 2024 Your Company. All rights reserved.</p></footer>';
      
      case 'hero':
        return '<div style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; padding: 60px 20px; text-align: center; border-radius: 12px;"><h1 style="margin: 0 0 16px 0; font-size: 2.5rem;">Hero Section</h1><p style="margin: 0 0 24px 0; font-size: 1.125rem; opacity: 0.9;">Main banner area for your content.</p><button style="background: white; color: #3b82f6; padding: 12px 32px; border: none; border-radius: 6px; font-weight: 600; cursor: pointer;">Get Started</button></div>';
      
      case 'gallery':
        return '<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; padding: 20px;"><img src="https://via.placeholder.com/150x150/3b82f6/ffffff?text=1" style="width: 100%; border-radius: 8px;"><img src="https://via.placeholder.com/150x150/10b981/ffffff?text=2" style="width: 100%; border-radius: 8px;"><img src="https://via.placeholder.com/150x150/f59e0b/ffffff?text=3" style="width: 100%; border-radius: 8px;"></div>';
      
      case 'testimonial':
        return '<div style="background: white; padding: 24px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); text-align: center;"><p style="font-style: italic; color: #6b7280; margin: 0 0 16px 0;">"This is an amazing product that has transformed our business!"</p><p style="font-weight: 600; color: #1f2937; margin: 0;">- John Doe, CEO</p></div>';
      
      case 'contact':
        return '<div style="background: white; padding: 24px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);"><h3 style="margin: 0 0 16px 0; color: #1f2937;">Contact Us</h3><input type="email" placeholder="Your email" style="width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 6px; margin-bottom: 12px;"><textarea placeholder="Your message" style="width: 100%; padding: 12px; border: 1px solid #d1d5db; border-radius: 6px; height: 100px; margin-bottom: 12px;"></textarea><button style="background: #3b82f6; color: white; padding: 12px 24px; border: none; border-radius: 6px; cursor: pointer;">Send Message</button></div>';
      
      case 'social':
        return '<div style="display: flex; gap: 16px; justify-content: center; padding: 20px;"><a href="#" style="color: #3b82f6; font-size: 1.5rem;"><i class="fab fa-facebook"></i></a><a href="#" style="color: #1da1f2; font-size: 1.5rem;"><i class="fab fa-twitter"></i></a><a href="#" style="color: #e4405f; font-size: 1.5rem;"><i class="fab fa-instagram"></i></a><a href="#" style="color: #0077b5; font-size: 1.5rem;"><i class="fab fa-linkedin"></i></a></div>';
      
      case 'video':
        return '<div style="background: #000; border-radius: 8px; padding: 20px; text-align: center;"><div style="background: #374151; color: white; padding: 40px; border-radius: 8px;"><i class="fas fa-play-circle" style="font-size: 3rem; margin-bottom: 16px;"></i><p style="margin: 0;">Video Player Placeholder</p></div></div>';
      
      case 'map':
        return '<div style="background: #e5e7eb; border-radius: 8px; padding: 20px; text-align: center;"><div style="background: #9ca3af; color: white; padding: 40px; border-radius: 8px;"><i class="fas fa-map-marker-alt" style="font-size: 2rem; margin-bottom: 16px;"></i><p style="margin: 0;">Interactive Map</p></div></div>';
      
      case 'table':
        return '<table style="width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);"><thead style="background: #f3f4f6;"><tr><th style="padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb;">Name</th><th style="padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb;">Email</th><th style="padding: 12px; text-align: left; border-bottom: 1px solid #e5e7eb;">Status</th></tr></thead><tbody><tr><td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">John Doe</td><td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">john@example.com</td><td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">Active</td></tr><tr><td style="padding: 12px;">Jane Smith</td><td style="padding: 12px;">jane@example.com</td><td style="padding: 12px;">Active</td></tr></tbody></table>';
      
      case 'chart':
        return '<div style="background: white; padding: 24px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);"><h3 style="margin: 0 0 16px 0; color: #1f2937;">Data Chart</h3><div style="display: flex; align-items: end; gap: 8px; height: 120px;"><div style="background: #3b82f6; width: 30px; height: 60px; border-radius: 4px;"></div><div style="background: #10b981; width: 30px; height: 90px; border-radius: 4px;"></div><div style="background: #f59e0b; width: 30px; height: 40px; border-radius: 4px;"></div><div style="background: #ef4444; width: 30px; height: 80px; border-radius: 4px;"></div></div></div>';
      
      default:
        return '<div style="padding: 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">New Component</div>';
    }
  }

  getDragElementCSS(type: string): string {
    const styles = {
      'button': `
        .dragged-button {
          padding: 10px 20px;
          background: #007bff;
          color: white;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          margin: 5px;
        }
        .dragged-button:hover {
          background: #0056b3;
        }
      `,
      'text': `
        .dragged-text {
          color: #333;
          font-size: 16px;
          margin: 10px 0;
          line-height: 1.5;
        }
      `,
      'image': `
        .dragged-image {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          margin: 10px 0;
        }
      `,
      'div': `
        .dragged-div {
          padding: 15px;
          background: #f8f9fa;
          border: 1px solid #dee2e6;
          border-radius: 5px;
          margin: 10px 0;
        }
      `,
      'heading': `
        .dragged-heading {
          color: #333;
          font-size: 24px;
          margin: 15px 0;
          font-weight: bold;
        }
      `,
      'card': `
        .dragged-card {
          padding: 20px;
          background: white;
          border: 1px solid #ddd;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          margin: 10px 0;
        }
        .dragged-card h3 {
          margin-top: 0;
          color: #333;
        }
      `,
      'form': `
        .dragged-form {
          padding: 15px;
          background: #f8f9fa;
          border-radius: 5px;
          margin: 10px 0;
        }
        .dragged-form input {
          padding: 8px;
          border: 1px solid #ddd;
          border-radius: 3px;
          margin-right: 10px;
        }
        .dragged-form button {
          padding: 8px 15px;
          background: #28a745;
          color: white;
          border: none;
          border-radius: 3px;
          cursor: pointer;
        }
      `
    };
    return styles[type as keyof typeof styles] || '';
  }

  getDragElementJS(type: string): string {
    const scripts = {
      'button': `
        console.log('Button element added');
      `,
      'text': `
        console.log('Text element added');
      `,
      'image': `
        console.log('Image element added');
      `,
      'div': `
        console.log('Div element added');
      `,
      'heading': `
        console.log('Heading element added');
      `,
      'card': `
        console.log('Card element added');
      `,
      'form': `
        console.log('Form element added');
        // Add form submission handler
        document.querySelectorAll('.dragged-form').forEach(form => {
          form.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Form submitted!');
          });
        });
      `
    };
    return scripts[type as keyof typeof scripts] || '';
  }

  updateEditorContent(): void {
    // If VvvebJs is initialized, update its content
    try {
      // Check if VvvebJs is available globally
      const vvveb = (window as any).Vvveb;
      if (vvveb && vvveb.Builder) {
        console.log('Updating VvvebJs editor content');
        // This would update the VvvebJs editor content
        // For now, we'll just log that we would update it
      } else {
        console.log('VvvebJs not available, updating content manually');
        // Update the editor container directly
        if (this.editorContainer && this.editorContainer.nativeElement) {
          this.editorContainer.nativeElement.innerHTML = this.currentHtml;
        }
      }
    } catch (error) {
      console.error('Error updating VvvebJs content:', error);
      // Fallback: update the editor container directly
      if (this.editorContainer && this.editorContainer.nativeElement) {
        this.editorContainer.nativeElement.innerHTML = this.currentHtml;
      }
    }
  }

  setPreviewMode(mode: string, event?: Event): void {
    console.log('Setting preview mode:', mode);
    
    // Remove active class from all view buttons
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(btn => btn.classList.remove('active'));
    
    // Add active class to clicked button
    if (event) {
      const clickedButton = event.target as HTMLElement;
      if (clickedButton && clickedButton.closest('.view-btn')) {
        clickedButton.closest('.view-btn')?.classList.add('active');
      }
    }
    
    // Get the preview container
    const previewContainer = document.getElementById('previewContainer');
    if (!previewContainer) {
      console.log('Preview container not found');
      return;
    }
    
    // Remove existing preview mode classes
    previewContainer.classList.remove('preview-desktop', 'preview-tablet', 'preview-mobile');
    
    // Apply the selected preview mode
    switch (mode) {
      case 'desktop':
        previewContainer.classList.add('preview-desktop');
        console.log('Preview mode set to Desktop');
        break;
      case 'tablet':
        previewContainer.classList.add('preview-tablet');
        console.log('Preview mode set to Tablet');
        break;
      case 'mobile':
        previewContainer.classList.add('preview-mobile');
        console.log('Preview mode set to Mobile');
        break;
      default:
        previewContainer.classList.add('preview-desktop');
        console.log('Preview mode set to Desktop (default)');
    }
    
    // Update the preview content
    this.updatePreview();
  }

  onTabChange(tab: string): void {
    this.activeTab = tab;
    console.log('Switched to tab:', tab);
    
    if (tab === 'preview') {
      // Wait for the DOM to update, then update preview
      setTimeout(() => {
        console.log('Updating preview for tab change...');
        this.updatePreview();
      }, 200);
    }
  }

  updatePreview(): void {
    // Try multiple methods to find the preview container
    let previewElement = null;
    
    // Method 1: Try ViewChild
    if (this.previewContainer) {
      previewElement = this.previewContainer.nativeElement;
      console.log('Found preview container via ViewChild');
    } else {
      // Method 2: Try by ID
      previewElement = document.getElementById('previewContainer');
      if (previewElement) {
        console.log('Found preview container via ID');
      } else {
        // Method 3: Try by class selector
        previewElement = document.querySelector('.preview-frame');
        if (previewElement) {
          console.log('Found preview container via class selector');
        } else {
          // Method 4: Try to find any element with the ID
          previewElement = document.querySelector('[id="previewContainer"]');
          if (previewElement) {
            console.log('Found preview container via attribute selector');
          }
        }
      }
    }
    
    if (previewElement) {
      console.log('Preview container found, updating...');
      
      // Clear previous content
      previewElement.innerHTML = '';
      
      if (!this.currentHtml) {
        // Show placeholder if no content
        previewElement.innerHTML = `
          <div class="preview-placeholder">
            <i class="fas fa-eye-slash"></i>
            <p>No content to preview. Add some components first!</p>
          </div>
        `;
        return;
      }
      
      // Create a complete HTML document for preview
      const previewHtml = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Widget Preview</title>
          <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              background: #f8fafc;
              color: #333;
              line-height: 1.6;
              padding: 20px;
            }
            ${this.currentCss}
          </style>
        </head>
        <body>
          ${this.currentHtml}
          <script>
            try {
              ${this.currentJs}
            } catch (error) {
              console.error('Widget JavaScript error:', error);
            }
          </script>
        </body>
        </html>
      `;
      
      // Create blob URL and iframe
      const blob = new Blob([previewHtml], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      
      const iframe = document.createElement('iframe');
      iframe.src = url;
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.border = 'none';
      iframe.style.borderRadius = '8px';
      iframe.style.background = 'white';
      
      previewElement.appendChild(iframe);
      
      console.log('Preview updated with URL:', url);
    } else {
      console.log('Preview container not available - trying alternative method...');
      // Try one more time after a longer delay
      setTimeout(() => {
        console.log('Retrying preview update after delay...');
        const altPreviewElement = document.querySelector('#previewContainer') || 
                                 document.querySelector('.preview-frame') ||
                                 document.querySelector('[id="previewContainer"]');
        if (altPreviewElement) {
          console.log('Found preview container on retry, updating...');
          this.updatePreview();
        } else {
          console.log('Still no preview container found - checking if tab is active...');
          console.log('Active tab:', this.activeTab);
          console.log('Current HTML length:', this.currentHtml?.length || 0);
          
          // If we're not on preview tab, switch to it
          if (this.activeTab !== 'preview') {
            console.log('Switching to preview tab...');
            this.activeTab = 'preview';
            setTimeout(() => {
              this.updatePreview();
            }, 100);
          }
        }
      }, 300);
    }
  }

  getPricingHTML(): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SaaS Pricing Widget</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body>
    <div class="pricing-container">
        <div class="pricing-header">
            <h1>Choose Your Perfect Plan</h1>
            <p>Start your journey with our flexible pricing options</p>
        </div>
        
        <div class="pricing-cards">
            <!-- Starter Plan -->
            <div class="pricing-card starter">
                <div class="card-header">
                    <h3>Starter</h3>
                    <div class="price">
                        <span class="currency">$</span>
                        <span class="amount">29</span>
                        <span class="period">/month</span>
                    </div>
                </div>
                <div class="card-features">
                    <ul>
                        <li><i class="fas fa-check"></i> 5 Projects</li>
                        <li><i class="fas fa-check"></i> 10GB Storage</li>
                        <li><i class="fas fa-check"></i> Basic Support</li>
                        <li><i class="fas fa-check"></i> Email Integration</li>
                        <li><i class="fas fa-times"></i> Advanced Analytics</li>
                        <li><i class="fas fa-times"></i> Priority Support</li>
                    </ul>
                </div>
                <div class="card-action">
                    <button class="btn-primary" onclick="selectPlan('starter')">Get Started</button>
                </div>
            </div>

            <!-- Professional Plan -->
            <div class="pricing-card professional featured">
                <div class="popular-badge">Most Popular</div>
                <div class="card-header">
                    <h3>Professional</h3>
                    <div class="price">
                        <span class="currency">$</span>
                        <span class="amount">79</span>
                        <span class="period">/month</span>
                    </div>
                </div>
                <div class="card-features">
                    <ul>
                        <li><i class="fas fa-check"></i> 25 Projects</li>
                        <li><i class="fas fa-check"></i> 100GB Storage</li>
                        <li><i class="fas fa-check"></i> Priority Support</li>
                        <li><i class="fas fa-check"></i> Advanced Analytics</li>
                        <li><i class="fas fa-check"></i> API Access</li>
                        <li><i class="fas fa-check"></i> Custom Integrations</li>
                    </ul>
                </div>
                <div class="card-action">
                    <button class="btn-primary" onclick="selectPlan('professional')">Get Started</button>
                </div>
            </div>

            <!-- Enterprise Plan -->
            <div class="pricing-card enterprise">
                <div class="card-header">
                    <h3>Enterprise</h3>
                    <div class="price">
                        <span class="currency">$</span>
                        <span class="amount">199</span>
                        <span class="period">/month</span>
                    </div>
                </div>
                <div class="card-features">
                    <ul>
                        <li><i class="fas fa-check"></i> Unlimited Projects</li>
                        <li><i class="fas fa-check"></i> 1TB Storage</li>
                        <li><i class="fas fa-check"></i> 24/7 Support</li>
                        <li><i class="fas fa-check"></i> Advanced Analytics</li>
                        <li><i class="fas fa-check"></i> Custom Development</li>
                        <li><i class="fas fa-check"></i> Dedicated Manager</li>
                    </ul>
                </div>
                <div class="card-action">
                    <button class="btn-primary" onclick="selectPlan('enterprise')">Contact Sales</button>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`;
  }

  getPricingCSS(): string {
    return `/* Pricing Widget Styles */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    padding: 20px;
}

.pricing-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 40px 20px;
}

.pricing-header {
    text-align: center;
    margin-bottom: 60px;
    color: white;
}

.pricing-header h1 {
    font-size: 3rem;
    margin-bottom: 20px;
    font-weight: 700;
}

.pricing-header p {
    font-size: 1.2rem;
    opacity: 0.9;
}

.pricing-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 30px;
    margin-top: 40px;
}

.pricing-card {
    background: white;
    border-radius: 20px;
    padding: 40px 30px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
}

.pricing-card:hover {
    transform: translateY(-10px);
    box-shadow: 0 30px 60px rgba(0, 0, 0, 0.2);
}

.pricing-card.featured {
    border: 3px solid #007bff;
    transform: scale(1.05);
}

.pricing-card.featured:hover {
    transform: scale(1.05) translateY(-10px);
}

.popular-badge {
    position: absolute;
    top: 20px;
    right: -30px;
    background: #007bff;
    color: white;
    padding: 8px 40px;
    font-size: 0.9rem;
    font-weight: 600;
    transform: rotate(45deg);
}

.card-header {
    text-align: center;
    margin-bottom: 30px;
}

.card-header h3 {
    font-size: 1.8rem;
    color: #333;
    margin-bottom: 20px;
}

.price {
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 5px;
}

.currency {
    font-size: 1.5rem;
    color: #666;
    font-weight: 500;
}

.amount {
    font-size: 3.5rem;
    font-weight: 700;
    color: #007bff;
}

.period {
    font-size: 1.1rem;
    color: #666;
    font-weight: 500;
}

.card-features {
    margin-bottom: 30px;
}

.card-features ul {
    list-style: none;
}

.card-features li {
    padding: 12px 0;
    display: flex;
    align-items: center;
    gap: 15px;
    font-size: 1rem;
    color: #555;
    border-bottom: 1px solid #f0f0f0;
}

.card-features li:last-child {
    border-bottom: none;
}

.card-features i.fa-check {
    color: #28a745;
    font-size: 1.1rem;
}

.card-features i.fa-times {
    color: #dc3545;
    font-size: 1.1rem;
}

.card-action {
    text-align: center;
}

.btn-primary {
    background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
    color: white;
    border: none;
    padding: 15px 40px;
    border-radius: 50px;
    font-size: 1.1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    width: 100%;
}

.btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(0, 123, 255, 0.3);
}

/* Responsive Design */
@media (max-width: 768px) {
    .pricing-header h1 {
        font-size: 2rem;
    }
    
    .pricing-cards {
        grid-template-columns: 1fr;
        gap: 20px;
    }
    
    .pricing-card.featured {
        transform: none;
    }
    
    .pricing-card.featured:hover {
        transform: translateY(-10px);
    }
    
    .amount {
        font-size: 2.5rem;
    }
}`;
  }

  getPricingJS(): string {
    return `// Pricing Widget JavaScript
function selectPlan(plan) {
    // Show loading state
    const button = event.target;
    const originalText = button.textContent;
    button.textContent = 'Processing...';
    button.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        // Show success message
        alert(\`Thank you for choosing the \${plan} plan! You will be redirected to checkout.\`);
        
        // Reset button
        button.textContent = originalText;
        button.disabled = false;
        
        // Here you would typically redirect to checkout or open a modal
        console.log('Selected plan:', plan);
        
        // Example: Track the selection
        trackPlanSelection(plan);
    }, 1000);
}

function trackPlanSelection(plan) {
    // Analytics tracking
    console.log('Plan selected:', plan);
    
    // You can integrate with Google Analytics, Mixpanel, etc.
    if (typeof gtag !== 'undefined') {
        gtag('event', 'plan_selected', {
            'plan_name': plan,
            'value': getPlanValue(plan)
        });
    }
}

function getPlanValue(plan) {
    const planValues = {
        'starter': 29,
        'professional': 79,
        'enterprise': 199
    };
    return planValues[plan] || 0;
}

// Add hover effects
document.addEventListener('DOMContentLoaded', function() {
    const cards = document.querySelectorAll('.pricing-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
});

// Add smooth scrolling for better UX
function smoothScrollTo(element) {
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
}`;
  }

  editWidget(widget: any): void {
    console.log('=== EDIT WIDGET DEBUG ===');
    console.log('Widget object:', widget);
    console.log('Widget type:', typeof widget);
    console.log('Widget keys:', Object.keys(widget || {}));
    
    if (!widget) {
      console.error('Widget is null or undefined');
      alert('Widget data is missing. Please try again.');
      return;
    }
    
    // Handle different possible id field names
    if (!widget.id && widget._id) {
      widget.id = widget._id;
    }
    
    if (!widget.id) {
      console.error('Widget ID is missing:', widget);
      console.log('Available fields:', Object.keys(widget));
      alert('Widget ID is missing. Please try again.');
      return;
    }
    
    console.log('Widget ID:', widget.id);
    console.log('Widget name:', widget.name);
    console.log('Widget category:', widget.category);
    console.log('Widget HTML length:', widget.html?.length || 0);
    console.log('Widget CSS length:', widget.css?.length || 0);
    console.log('Widget JS length:', widget.js?.length || 0);
    
    // Set editing mode
    this.isEditing = true;
    this.editingWidget = widget;
    
    // Load widget data into editor with proper defaults
    this.widgetName = widget.name || 'Untitled Widget';
    this.widgetCategory = widget.category || 'General';
    this.currentHtml = widget.html || '';
    this.currentCss = widget.css || '';
    this.currentJs = widget.js || '';
    
    console.log('Loaded widget data into editor:', {
      name: this.widgetName,
      category: this.widgetCategory,
      htmlLength: this.currentHtml.length,
      cssLength: this.currentCss.length,
      jsLength: this.currentJs.length
    });
    
    // Update editor content
    this.updateEditorContent();
    
    // Switch to design tab
    this.activeTab = 'design';
    
    // Update preview with delay to ensure DOM is ready
    setTimeout(() => {
      console.log('Updating preview after edit...');
      this.updatePreview();
    }, 500); // Increased delay for better reliability
    
    console.log(`Successfully started editing widget: ${widget.name}`);
    console.log('=== END EDIT WIDGET DEBUG ===');
  }

  deleteWidget(widgetId: string): void {
    console.log('Deleting widget:', widgetId);
    
    if (confirm('Are you sure you want to delete this widget? This action cannot be undone.')) {
      this.widgetService.deleteWidget(widgetId).subscribe({
        next: (response) => {
          console.log('Widget deleted successfully:', response);
          alert('Widget deleted successfully!');
          
          // Remove from local array
          this.widgets = this.widgets.filter(w => w.id !== widgetId);
          
          // Reload widgets from backend
          this.loadWidgetsFromBackend();
        },
        error: (error) => {
          console.error('Failed to delete widget:', error);
          alert('Failed to delete widget. Check console for details.');
        }
      });
    }
  }

  updateWidget(): void {
    if (this.isSaving) {
      console.log('Already saving, please wait...');
      return;
    }

    if (!this.editingWidget || !this.editingWidget.id) {
      alert('No widget selected for editing');
      return;
    }

    if (!this.widgetName || this.widgetName.trim() === '') {
      alert('Please enter a widget name');
      return;
    }

    this.isSaving = true;

    const widgetData: WidgetData = {
      name: this.widgetName.trim(),
      category: this.widgetCategory || 'General',
      html: this.currentHtml || '',
      css: this.currentCss || '',
      js: this.currentJs || '',
      isActive: this.editingWidget.isActive || true
    };

    console.log('Updating widget:', this.editingWidget.id, widgetData);

    this.widgetService.updateWidget(this.editingWidget.id, widgetData).subscribe({
      next: (response) => {
        console.log('Widget updated successfully:', response);
        alert('Widget updated successfully!');
        
        // Reset editing state
        this.isEditing = false;
        this.editingWidget = null;
        
        // Clear form
        this.widgetName = '';
        this.widgetCategory = 'General';
        this.currentHtml = '';
        this.currentCss = '';
        this.currentJs = '';
        
        // Reload widgets and switch to database tab
        this.loadWidgetsFromBackend();
        this.activeTab = 'database';
        this.isSaving = false;
      },
      error: (error) => {
        console.error('Failed to update widget:', error);
        alert('Failed to update widget. Check console for details.');
        this.isSaving = false;
      }
    });
  }

  clearForm(): void {
    console.log('Clearing form...');
    this.widgetName = '';
    this.widgetCategory = 'General';
    this.currentHtml = '';
    this.currentCss = '';
    this.currentJs = '';
    this.isEditing = false;
    this.editingWidget = null;
    this.isSaving = false;
    
    // Update editor content
    this.updateEditorContent();
    
    // Update preview
    setTimeout(() => {
      this.updatePreview();
    }, 100);
    
    console.log('Form cleared successfully');
  }

  cancelEdit(): void {
    console.log('Canceling edit...');
    this.isEditing = false;
    this.editingWidget = null;
    this.clearForm();
    alert('Edit cancelled. Form has been cleared.');
  }

  // Debug method to test edit functionality
  debugEditWidget(): void {
    console.log('Debug: Testing edit widget functionality');
    console.log('Current widgets:', this.widgets);
    console.log('Is editing:', this.isEditing);
    console.log('Editing widget:', this.editingWidget);
    
    if (this.widgets.length > 0) {
      const testWidget = this.widgets[0];
      console.log('Testing edit with first widget:', testWidget);
      this.editWidget(testWidget);
    } else {
      alert('No widgets available to test edit functionality. Please save some widgets first.');
    }
  }
}
