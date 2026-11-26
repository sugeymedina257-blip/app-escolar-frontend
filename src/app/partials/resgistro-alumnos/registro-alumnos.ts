import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { AlumnosService } from '../../services/alumnos-service';
import { DatosAlumno } from '../../interfaces/usuarios.interfaces';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-registro-alumnos',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './registro-alumnos.html',
  styleUrl: './registro-alumnos.scss',
})
export class RegistroAlumnos implements OnInit {

  @Input() rol: string = '';
  @Input() datos_user: DatosAlumno = {} as DatosAlumno;

  private location = inject(Location);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);

    public alumno: DatosAlumno = {} as DatosAlumno;
    public errors: any = {};
    public editar: boolean = false;
    public idUser: number = 0;

    // Mostrar u ocultar contraseñas
    public mostrarPassword: boolean = false;
    public mostrarConfirmarPassword: boolean = false;

  constructor() { }

  ngOnInit(): void {
    this.alumno = this.alumnosService.esquemaAlumno();
    console.log('Datos del alumno:', this.alumno);
  }

  public regresar(): void {
    this.location.back();
  }

  public registrar(): void {
  this.errors = {};
  this.errors = this.alumnosService.validarAlumno(this.alumno);

  console.log('Errores de validación:', this.errors);

  if (Object.keys(this.errors).length > 0) {
    return;
  }

  if (this.alumno.password !== this.alumno.confirmar_password) {
    this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
    this.notificationService.error('Las contraseñas no coinciden');
    this.alumno.password = '';
    this.alumno.confirmar_password = '';
    return;
  }

  this.alumnosService.registrarAlumno(this.alumno).subscribe(
    (response) => {
      console.log('Respuesta del backend:', response);
      this.notificationService.success('Alumno registrado correctamente');
      this.regresar();
    },
    (error) => {
      console.error('Error al registrar el alumno:', error);
      this.notificationService.error('Error al registrar el alumno');
    }
  );
}
  

  public actualizar(): void {

  }

    public abrirCalendario(event: MouseEvent): void {
    const input = event.currentTarget as HTMLInputElement;

    if (typeof input.showPicker === 'function') {
     input.showPicker();
    }
  }

  public soloLetras(event: KeyboardEvent): void {
    const caracter = event.key;

    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]$/.test(caracter)) {
      event.preventDefault();
    }
  }
}