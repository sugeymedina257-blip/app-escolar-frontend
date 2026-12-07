
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AlumnoApi } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-alumnos-screen',
  imports: [...SHARED_IMPORTS, PageHeader],
  templateUrl: './alumnos-screen.html',
  styleUrl: './alumnos-screen.scss',
})
export class AlumnosScreen implements OnInit {
  private authService = inject(AuthService);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;

  public displayedColumns: string[] = [
    'matricula',
    'nombre',
    'email',
    'fecha_nacimiento',
    'curp',
    'rfc',
    'edad',
    'telefono',
    'ocupacion',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<AlumnoApi>([]);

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

    // Configurar el ordenamiento por matrícula y nombre completo
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'matricula':
          return Number(item.matricula) || item.matricula;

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

    this.obtenerAlumnos();
  }

  // Aplicar filtro de búsqueda
  public aplicarFiltro(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.dataSource.filter = valor.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  public obtenerAlumnos(): void {
    this.cargando = true;
    this.alumnosService.obtenerListaAlumnos().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de alumnos');
      }
    });
  }

  // idAlumno identifica el registro; idUsuario es la cuenta asociada
  public goEditar(idAlumno: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    if (this.rol === 'administrador' || (this.rol === 'alumno' && userId === idUsuario)) {
      // La ruta de edición se habilitará cuando se implemente la actualización
      this.router.navigate(['registro-usuarios', 'alumno', idAlumno]);
    } else {
      this.notificationService.error('No tienes permisos para editar este alumno');
    }
  }

  public delete(idAlumno: number, idUsuario: number): void {
  const userId = Number(this.authService.getUserId());

  if (this.rol !== 'administrador') {
    this.notificationService.error('No tienes permisos para eliminar alumnos');
    return;
  }

  if (userId === idUsuario) {
    this.notificationService.error('No puedes eliminar tu propio registro');
    return;
  }

  const confirmar = confirm('¿Estás seguro de que deseas eliminar este alumno?');

  if (!confirmar) {
    return;
  }

  this.alumnosService.eliminarAlumno(idAlumno).subscribe({
    next: () => {
      this.notificationService.success('Alumno eliminado correctamente');
      this.obtenerAlumnos();
    },
    error: (error) => {
      console.error('Error al eliminar el alumno:', error);
      this.notificationService.error('No se pudo eliminar el alumno');
    }
  });
  }
}
