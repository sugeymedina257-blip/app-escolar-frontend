// Define cómo se renderizan las rutas en el servidor. 
// Laconfiguración lo utiliza mediante app.config.server.ts.

import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
