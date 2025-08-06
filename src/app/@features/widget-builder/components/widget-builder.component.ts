import { Component, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WidgetBuilderService } from '../services/widget-builder.service';

declare var Vvveb: any;

@Component({
  selector: 'app-widget-builder',
  templateUrl: './widget-builder.component.html',
  styleUrls: ['./widget-builder.component.scss']
})
export class WidgetBuilderComponent implements OnInit, OnDestroy {
  @ViewChild('editorContainer', { static: true }) editorContainer!: ElementRef;
  @ViewChild('previewContainer', { static: true }) previewContainer!: ElementRef;

  widgetForm: FormGroup;
  activeTabIndex = 0;
  codeTabIndex = 0;
  isEditorLoaded = false;
  currentHtml = '';
  currentCss = '';
  currentJs = '';
  editor: any;
  isSaving = false;

  constructor(
    private fb: FormBuilder,
    private widgetService: WidgetBuilderService
  ) {
    this.widgetForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      category: ['general'],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.initializeVvvebJs();
    this.loadDefaultTemplate();
  }

  ngOnDestroy(): void {
    if (this.editor) {
      this.editor.destroy();
    }
  }

  private initializeVvvebJs(): void {
    // Initialize VvvebJs with custom configuration
    this.editor = new Vvveb.Builder({
      container: this.editorContainer.nativeElement,
      theme: 'modern',
      responsive: true,
      mobileFirst: true,
      components: [
        'text',
        'image',
        'button',
        'section',
        'container',
        'heading',
        'paragraph',
        'link',
        'video',
        'form'
      ],
      plugins: [
        'save',
        'undo',
        'redo',
        'preview',
        'code'
      ],
      onSave: (html: string, css: string, js: string) => {
        this.currentHtml = html;
        this.currentCss = css;
        this.currentJs = js;
        this.updatePreview();
      },
      onLoad: () => {
        this.isEditorLoaded = true;
        console.log('VvvebJs editor has been loaded successfully');
      }
    });

    // Add custom components
    this.addCustomComponents();
  }

  private addCustomComponents(): void {
    // Add custom SaaS-specific components
    this.editor.addComponent('saas-pricing-card', {
      name: 'Pricing Card',
      category: 'SaaS',
      attributes: {
        title: { type: 'text', name: 'Title' },
        price: { type: 'text', name: 'Price' },
        features: { type: 'list', name: 'Features' },
        buttonText: { type: 'text', name: 'Button Text' },
        buttonUrl: { type: 'url', name: 'Button URL' }
      },
      template: `
        <div class="pricing-card">
          <h3 class="card-title">{{title}}</h3>
          <div class="price">{{price}}</div>
          <ul class="features">
            {{#each features}}
              <li>{{this}}</li>
            {{/each}}
          </ul>
          <a href="{{buttonUrl}}" class="btn btn-primary">{{buttonText}}</a>
        </div>
      `
    });

    this.editor.addComponent('saas-feature-list', {
      name: 'Feature List',
      category: 'SaaS',
      attributes: {
        title: { type: 'text', name: 'Title' },
        features: { type: 'list', name: 'Features' }
      },
      template: `
        <div class="feature-list">
          <h3>{{title}}</h3>
          <ul>
            {{#each features}}
              <li>{{this}}</li>
            {{/each}}
          </ul>
        </div>
      `
    });
  }

  private loadDefaultTemplate(): void {
    const defaultTemplate = `
      <div class="widget-container">
        <header class="widget-header">
          <h1>Welcome to Our SaaS Platform</h1>
          <p>Build amazing widgets with our drag-and-drop editor</p>
        </header>
        <main class="widget-content">
          <section class="features">
            <h2>Key Features</h2>
            <ul>
              <li>Drag & Drop Builder</li>
              <li>Real-time Preview</li>
              <li>Mobile Responsive</li>
              <li>Custom Components</li>
            </ul>
          </section>
        </main>
        <footer class="widget-footer">
          <button class="cta-button">Get Started</button>
        </footer>
      </div>
    `;

    this.currentHtml = defaultTemplate;
    this.currentCss = this.getDefaultCss();
    this.currentJs = this.getDefaultJs();
  }

  private getDefaultCss(): string {
    return `
      .widget-container {
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        max-width: 800px;
        margin: 0 auto;
        padding: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border-radius: 10px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      }
      
      .widget-header {
        text-align: center;
        margin-bottom: 30px;
      }
      
      .widget-header h1 {
        font-size: 2.5rem;
        margin-bottom: 10px;
        font-weight: 700;
      }
      
      .widget-header p {
        font-size: 1.2rem;
        opacity: 0.9;
      }
      
      .widget-content {
        margin-bottom: 30px;
      }
      
      .features h2 {
        font-size: 1.8rem;
        margin-bottom: 20px;
        text-align: center;
      }
      
      .features ul {
        list-style: none;
        padding: 0;
      }
      
      .features li {
        padding: 10px 0;
        border-bottom: 1px solid rgba(255,255,255,0.1);
        font-size: 1.1rem;
      }
      
      .features li:before {
        content: "✓";
        margin-right: 10px;
        color: #4CAF50;
        font-weight: bold;
      }
      
      .widget-footer {
        text-align: center;
      }
      
      .cta-button {
        background: #4CAF50;
        color: white;
        border: none;
        padding: 15px 30px;
        font-size: 1.2rem;
        border-radius: 25px;
        cursor: pointer;
        transition: all 0.3s ease;
      }
      
      .cta-button:hover {
        background: #45a049;
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(0,0,0,0.3);
      }
      
      @media (max-width: 768px) {
        .widget-container {
          padding: 15px;
          margin: 10px;
        }
        
        .widget-header h1 {
          font-size: 2rem;
        }
        
        .widget-header p {
          font-size: 1rem;
        }
      }
    `;
  }

  private getDefaultJs(): string {
    return `
      // Widget initialization
      document.addEventListener('DOMContentLoaded', function() {
        // Add click handlers
        const ctaButton = document.querySelector('.cta-button');
        if (ctaButton) {
          ctaButton.addEventListener('click', function() {
            alert('Thank you for your interest!');
          });
        }
        
        // Add animations
        const features = document.querySelectorAll('.features li');
        features.forEach((feature, index) => {
          feature.style.animationDelay = (index * 0.1) + 's';
          feature.classList.add('fade-in');
        });
      });
    `;
  }

  onTabChange(event: any): void {
    this.activeTabIndex = event.index;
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
          <style>${this.currentCss}</style>
        </head>
        <body>
          ${this.currentHtml}
          <script>${this.currentJs}</script>
        </body>
        </html>
      `;
      
      previewElement.innerHTML = fullHtml;
    }
  }

  saveWidget(): void {
    if (this.widgetForm.valid && this.isEditorLoaded) {
      this.isSaving = true;
      
      const widgetData = {
        ...this.widgetForm.value,
        html: this.currentHtml,
        css: this.currentCss,
        js: this.currentJs,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      this.widgetService.saveWidget(widgetData).subscribe({
              next: (response) => {
        console.log('Widget saved successfully:', response);
        this.isSaving = false;
      },
      error: (error) => {
        console.error('Failed to save widget:', error);
        this.isSaving = false;
      }
      });
    }
  }

  exportWidget(): void {
    const widgetCode = `
<!-- Widget HTML -->
${this.currentHtml}

<!-- Widget CSS -->
<style>
${this.currentCss}
</style>

<!-- Widget JavaScript -->
<script>
${this.currentJs}
</script>
    `;
    
    const blob = new Blob([widgetCode], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'widget.html';
    a.click();
    window.URL.revokeObjectURL(url);
  }

  clearEditor(): void {
    if (this.editor) {
      this.editor.clear();
      this.loadDefaultTemplate();
    }
  }

  setPreviewMode(mode: string): void {
    console.log('Preview mode set to:', mode);
    // Implementation for preview mode switching
  }

  addComponent(type: string): void {
    console.log('Adding component:', type);
    // Implementation for adding components
  }
} 