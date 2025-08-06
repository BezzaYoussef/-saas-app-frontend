import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CoreModule } from './@core/core.module';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { StoreModule } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { SignupModule } from './@shared/signup/signup.module';
import { WidgetBuilderComponent } from './@features/widget-builder/components/widget-builder.component';
import { WidgetBuilderService } from './@features/widget-builder/services/widget-builder.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@NgModule({
  declarations: [AppComponent, WidgetBuilderComponent],
  imports: [
    BrowserModule,
    AppRoutingModule,
    CoreModule,
    StoreModule.forRoot({}, {}),
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,

    // new module
    SignupModule
  ],
  providers: [WidgetBuilderService],
  bootstrap: [AppComponent],
})
export class AppModule { }
