import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { AlumnosService } from '../../services/alumnos-service';
import { DatosAlumno, RegistroAlumno, ErroresFormulario } from '../../interfaces/usuarios.interfaces';
import { NotificationService } from '../../services/tools/notification-service';
import { mensajeError } from '../../shared/mensaje-error';
import { DateAdapter, MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { AdaptadorFechaEs, FORMATOS_FECHA_ES } from '../../shared/adaptador-fecha-es';


@Component({
  selector: 'app-registro-alumnos',
  imports: [
    ...SHARED_IMPORTS
  ],
  providers: [
    provideNativeDateAdapter(FORMATOS_FECHA_ES),
    { provide: DateAdapter, useClass: AdaptadorFechaEs },
    { provide: MAT_DATE_LOCALE, useValue: 'es-MX' },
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

  public alumno: RegistroAlumno = this.alumnosService.esquemaAlumno();
  public errors: ErroresFormulario = {};
  // La fecha de nacimiento no puede ser futura
  public maxDate: Date = new Date();
  @Input() public editar: boolean = false;
  @Input() public enviando: boolean = false;
  @Input() public idUser: number = 0;

  // Mostrar u ocultar contraseñas
  public mostrarPassword: boolean = false;
  public mostrarConfirmarPassword: boolean = false;

  constructor() { }

  ngOnInit(): void {
    this.alumno.rol = this.rol || 'alumno';

    // Obtener los datos del alumno cuando se va a editar
    if (this.editar && this.idUser) {
      this.enviando = true;

      this.alumnosService.obtenerAlumnoPorID(this.idUser).subscribe({
        next: (response) => {
          this.alumno = this.alumnosService.alumnoAFormulario(response);
          this.enviando = false;
        },
        error: (error) => {
          this.enviando = false;
          console.error('Error al obtener los datos del alumno:', error);
          this.notificationService.error(
            mensajeError(error, 'No se pudieron cargar los datos del alumno')
          );
        }
      });
    }
  }

  public regresar(): void {
    this.location.back();
  }

  public registrar(): void {
    const fechaCapturada = this.alumno.fecha_nacimiento;

    if (!fechaCapturada) {
      this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);

      this.notificationService.error(
        this.errors.fecha_nacimiento || 'Selecciona una fecha de nacimiento'
      );
      return;
    }

    const fecha = fechaCapturada instanceof Date
      ? fechaCapturada
      : new Date(`${String(fechaCapturada)}T00:00:00`);

    if (Number.isNaN(fecha.getTime())) {
      this.errors.fecha_nacimiento = 'Ingresa una fecha válida';
      this.notificationService.error('Ingresa una fecha de nacimiento válida');
      return;
    }

    this.alumno.fecha_nacimiento = fecha;

    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);

    if (Object.keys(this.errors).length > 0) {
      const primerError = Object.values(this.errors)[0];

      this.notificationService.error(
        String(primerError || 'Revisa los datos del formulario')
      );
      return;
    }

    const data = {
      ...this.alumno,
      rol: this.rol || 'alumno',
      fecha_nacimiento: `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
    };

    this.enviando = true;

    this.alumnosService.registrarAlumno(data).subscribe({
      next: () => {
        this.enviando = false;
        this.notificationService.success('Alumno registrado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        console.error('Error al registrar el alumno:', error);
        this.notificationService.error(
          mensajeError(error, 'Error al registrar el alumno')
        );
      }
    });
  }

  public actualizar(): void {
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);

    if (Object.keys(this.errors).length > 0) {
      const primerError = Object.values(this.errors)[0];
      this.notificationService.error(
        String(primerError || 'Revisa los datos del formulario')
      );
      return;
    }

    const fecha = this.alumno.fecha_nacimiento;

    if (!fecha) {
      this.notificationService.error('Selecciona una fecha de nacimiento');
      return;
    }

    const data = {
      id: this.idUser,
      rol: this.rol || 'alumno',
      matricula: this.alumno.matricula,
      first_name: this.alumno.first_name,
      last_name: this.alumno.last_name,
      email: this.alumno.email,
      fecha_nacimiento: `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`,
      curp: this.alumno.curp,
      rfc: this.alumno.rfc,
      edad: this.alumno.edad,
      telefono: this.alumno.telefono,
      ocupacion: this.alumno.ocupacion
    };

    this.enviando = true;

    this.alumnosService.actualizarAlumno(data).subscribe({
      next: () => {
        this.enviando = false;
        this.notificationService.success('Alumno actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        console.error('Error al actualizar el alumno:', error);
        this.notificationService.error(
          mensajeError(error, 'No se pudo actualizar el alumno')
        );
      }
    });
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
