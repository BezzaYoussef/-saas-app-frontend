import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

// Components
import { WidgetBuilderComponent } from './components/widget-builder.component';

// Services
import { WidgetBuilderService } from './services/widget-builder.service';

@NgModule({
  declarations: [
    WidgetBuilderComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule
  ],
  providers: [
    WidgetBuilderService
  ],
  exports: [
    WidgetBuilderComponent
  ]
})
export class WidgetBuilderModule { } 