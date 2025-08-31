import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CoreModule } from './@core/core.module';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { StoreModule } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { WidgetBuilderModule } from './@features/widget-builder/widget-builder.module';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HomeComponent } from './@public/home/home.component';
import { SigninComponent } from './@public/auth/signin/signin.component';
import { SignupComponent } from './@public/auth/signup/signup.component';

@NgModule({
  declarations: [
    AppComponent, 
    HomeComponent,
    SigninComponent,
    SignupComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    CoreModule,
    StoreModule.forRoot({}, {}),
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,

    // Feature modules
    WidgetBuilderModule
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule { }
