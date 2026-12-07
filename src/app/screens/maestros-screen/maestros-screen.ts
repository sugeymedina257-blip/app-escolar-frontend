
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { MaestroApi } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-maestros-screen',
  imports: [...SHARED_IMPORTS, PageHeader],
  templateUrl: './maestros-screen.html',
  styleUrl: './maestros-screen.scss',
})
export class MaestrosScreen implements OnInit {
  private authService = inject(AuthService);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'id_trabajador',
    'nombre',
    'email',
    'fecha_nacimiento',
    'telefono',
    'rfc',
    'cubiculo',
    'area_investigacion',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<MaestroApi>([]);

  // Conectar el paginador
  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator | undefined) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  // Conectar el ordenamiento
  @ViewChild(MatSort) set sort(sort: MatSort | undefined) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();

    // Configurar el ordenamiento por ID trabajador y nombre completo
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'id_trabajador':
          return Number(item.id_trabajador) || item.id_trabajador;

        case 'nombre':
          return `${item.user.first_name} ${item.user.last_name}`.toLowerCase();

        default:
          return (item as any)[property] ?? '';
      }
    };

    // Configurar el filtro por nombre y apellido
    this.dataSource.filterPredicate = (data, filter) => {
      const nombre = data.user?.first_name?.toLowerCase() ?? '';
      const apellido = data.user?.last_name?.toLowerCase() ?? '';
      const nombreCompleto = `${nombre} ${apellido}`;

      return nombreCompleto.includes(filter);
    };

    this.obtenerMaestros();
  }

  // Aplicar filtro de búsqueda
  public aplicarFiltro(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.dataSource.filter = valor.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  public obtenerMaestros(): void {
    this.cargando = true;
    this.maestrosService.obtenerListaMaestros().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de maestros');
      }
    });
  }

  // idMaestro identifica el registro; idUsuario es la cuenta asociada
  public goEditar(idMaestro: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    if (this.rol === 'administrador' || (this.rol === 'maestro' && userId === idUsuario)) {
      this.router.navigate(['registro-usuarios', 'maestro', idMaestro]);
    } else {
      this.notificationService.error('No tienes permisos para editar este maestro');
    }
  }

  public delete(idMaestro: number, idUsuario: number): void {
  const userId = Number(this.authService.getUserId());

  if (this.rol !== 'administrador') {
    this.notificationService.error('No tienes permisos para eliminar maestros');
    return;
  }

  if (userId === idUsuario) {
    this.notificationService.error('No puedes eliminar tu propio registro');
    return;
  }

  const confirmar = confirm('¿Estás seguro de que deseas eliminar este maestro?');

  if (!confirmar) {
    return;
  }

  this.maestrosService.eliminarMaestro(idMaestro).subscribe({
    next: () => {
      this.notificationService.success('Maestro eliminado correctamente');
      this.obtenerMaestros();
    },
    error: () => {
      this.notificationService.error('No se pudo eliminar el maestro');
    }
  });
}
}
