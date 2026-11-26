import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { MaestrosService } from '../../services/maestros-service';
import { DatosMaestro } from '../../interfaces/usuarios.interfaces';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-registro-maestros',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './registro-maestros.html',
  styleUrl: './registro-maestros.scss',
})
export class RegistroMaestros implements OnInit {

  @Input() rol: string = '';
  @Input() datos_user: DatosMaestro = {} as DatosMaestro;

  private location = inject(Location);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);

  public maestro: DatosMaestro = {} as DatosMaestro;
  public errors: any = {};
  public editar: boolean = false;
  // Mostrar u ocultar contraseñas
  public mostrarPassword: boolean = false;
  public mostrarConfirmarPassword: boolean = false;
  public idUser: number = 0;
  public listaMaterias: string[] = [
  'Aplicaciones Web',
  'Programación 1',
  'Bases de datos',
  'Tecnologías Web',
  'Minería de datos',
  'Desarrollo móvil',
  'Estructuras de datos',
  'Administración de redes',
  'Ingeniería de Software',
  'Administración de S.O.'
  ];

  constructor() { }

 ngOnInit(): void {
  this.maestro = this.maestrosService.esquemaMaestro();
  this.maestro.rol = this.rol;

  console.log('Datos del maestro:', this.maestro);
}

  public abrirCalendario(event: MouseEvent): void {
    const input = event.currentTarget as HTMLInputElement;

    if (typeof input.showPicker === 'function') {
      input.showPicker();
    }
  }

  public regresar(): void {
    this.location.back();
  }

  public registrar(): void {
  this.errors = {};
  this.errors = this.maestrosService.validarMaestro(this.maestro);

  console.log('Errores de validación:', this.errors);

  if (Object.keys(this.errors).length > 0) {
    return;
  }

  if (this.maestro.password !== this.maestro.confirmar_password) {
    this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
    this.notificationService.error('Las contraseñas no coinciden');
    this.maestro.password = '';
    this.maestro.confirmar_password = '';
    return;
  }

  this.maestrosService.registrarMaestro(this.maestro).subscribe(
    (response) => {
      console.log('Respuesta del backend:', response);
      this.notificationService.success('Maestro registrado correctamente');
      this.regresar();
    },
    (error) => {
      console.error('Error al registrar el maestro:', error);
      this.notificationService.error('Error al registrar el maestro');
    }
  );
}
  

  public actualizar(): void {

  }

  public soloLetras(event: KeyboardEvent): void {
    const caracter = event.key;

    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]$/.test(caracter)) {
      event.preventDefault();
    }
  }

  public seleccionarMateria(materia: string, seleccionada: boolean): void {
  if (seleccionada) {
    if (!this.maestro.materias.includes(materia)) {
      this.maestro.materias.push(materia);
    }
  } else {
    this.maestro.materias = this.maestro.materias.filter(
      (item) => item !== materia
    );
  }
}

public materiaSeleccionada(materia: string): boolean {
  return this.maestro.materias.includes(materia);
}

}
