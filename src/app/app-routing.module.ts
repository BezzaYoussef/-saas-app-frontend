import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SignupComponent } from './@shared/signup/components/signup.component';
import { WidgetBuilderComponent } from './@features/widget-builder/components/widget-builder.component';

const routes: Routes = [
  {
    path: '',
    redirectTo: '/widget-builder',
    pathMatch: 'full'
  },
  {
    path: 'widget-builder',
    component: WidgetBuilderComponent
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
