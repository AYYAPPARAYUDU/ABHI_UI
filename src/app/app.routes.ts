import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'portfolio'
  },
  {
    path: 'portfolio',
    loadComponent: () => import('./pages/portfolio/portfolio').then(m => m.Portfolio)
  },
  {
    path: 'holo-lab',
    loadComponent: () => import('./pages/holo-lab/holo-lab').then(m => m.HoloLab)
  },
  {
    path: 'components',
    loadComponent: () => import('./pages/component-foundry/component-foundry').then(m => m.ComponentFoundry)
  },
  {
    path: 'dsa-engine',
    loadComponent: () => import('./pages/dsa-engine/dsa-engine').then(m => m.DsaEngine)
  },
  {
    path: 'dashboards',
    loadComponent: () => import('./pages/dashboards/dashboards').then(m => m.Dashboards)
  },
  {
    path: 'diagrams',
    loadComponent: () => import('./pages/diagram-studio/diagram-studio').then(m => m.DiagramStudio)
  },
  {
    path: 'spatial-4d',
    loadComponent: () => import('./pages/spatial-4d/spatial-4d').then(m => m.Spatial4d)
  },
  {
    path: 'quantum-worlds',
    loadComponent: () => import('./pages/quantum-worlds/quantum-worlds').then(m => m.QuantumWorlds)
  },
  {
    path: 'characters-3d',
    loadComponent: () => import('./pages/characters-3d/characters-3d').then(m => m.Characters3d)
  },
  {
    path: 'graphs',
    redirectTo: 'dashboards'
  },
  {
    path: 'tech-matrix',
    loadComponent: () => import('./pages/tech-matrix/tech-matrix').then(m => m.TechMatrix)
  },
  {
    path: 'theme-studio',
    loadComponent: () => import('./pages/theme-studio/theme-studio').then(m => m.ThemeStudio)
  },
  {
    path: '**',
    redirectTo: 'portfolio'
  }
];
