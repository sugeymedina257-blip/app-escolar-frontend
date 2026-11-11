import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { AlumnosService } from '../../services/alumnos-service';
import { DatosAlumno } from '../../interfaces/usuarios.interfaces';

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

    // TODO backend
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