import { Injectable, inject } from '@angular/core';
import { DatosMaestro, MaestroApi } from '../interfaces/usuarios.interfaces';
import { ValidatorService } from './tools/validator-service';
import { ErrorsService } from './tools/errors-service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth-service';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class MaestrosService {

  // Inyectar los servicios de validación y mensajes de error
  private validatorService = inject(ValidatorService);
  private errorsService = inject(ErrorsService);
  private http = inject(HttpClient);
  private authService = inject(AuthService);


  private getAuthHeaders(): HttpHeaders {
  const token = this.authService.getSessionToken();
  return token
    ? new HttpHeaders({ 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` })
    : new HttpHeaders({ 'Content-Type': 'application/json' });
  }

  // Inicializar los campos del maestro
  public esquemaMaestro(): DatosMaestro {
  return {
    id: 0,
    id_trabajador: null as any,
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirmar_password: '',
    fecha_nacimiento: '',
    telefono: '',
    rfc: '',
    cubiculo: '',
    area_investigacion: null as any,
    materias: [],
    rol: ''
  };
  }

  // Método para validar los datos del maestro
public validarMaestro(data: DatosMaestro): any {
  let error: any = {};

  // Validar ID del trabajador
  if (!this.validatorService.required(data.id_trabajador)) {
    error.id_trabajador = this.errorsService.required;
  } else if (!this.validatorService.digits(data.id_trabajador)) {
    error.id_trabajador = this.errorsService.numeric;
  }

  // Validar nombre
  if (!this.validatorService.required(data.first_name)) {
    error.first_name = this.errorsService.required;
  } else if (!this.validatorService.words(data.first_name)) {
    error.first_name = this.errorsService.generic;
  }

  // Validar apellidos
  if (!this.validatorService.required(data.last_name)) {
    error.last_name = this.errorsService.required;
  } else if (!this.validatorService.words(data.last_name)) {
    error.last_name = this.errorsService.generic;
  }

  // Validar correo electrónico
  if (!this.validatorService.required(data.email)) {
    error.email = this.errorsService.required;
  } else if (!this.validatorService.email(data.email)) {
    error.email = this.errorsService.email;
  }

    // Validar contraseña
  if (!this.validatorService.required(data.password)) {
    error.password = this.errorsService.required;
  } else if (data.password.length < 8) {
    error.password = 'La contraseña debe tener al menos 8 caracteres';
  }

  // Validar confirmación de contraseña
  if (!this.validatorService.required(data.confirmar_password)) {
    error.confirmar_password = this.errorsService.required;
  } else if (data.password !== data.confirmar_password) {
    error.confirmar_password = 'Las contraseñas no coinciden';
  }

  // Validar fecha de nacimiento
  if (!this.validatorService.required(data.fecha_nacimiento)) {
    error.fecha_nacimiento = this.errorsService.required;
  } else if (!this.validatorService.date(data.fecha_nacimiento)) {
    error.fecha_nacimiento = this.errorsService.betweenDate;
  }

  // Validar teléfono
  if (!this.validatorService.required(data.telefono)) {
    error.telefono = this.errorsService.required;
  } else if (!this.validatorService.phone(data.telefono)) {
    error.telefono = 'El teléfono debe contener exactamente 10 dígitos numéricos';
  }

  // Validar RFC
  const rfcRegex = /^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/i;

  if (!this.validatorService.required(data.rfc)) {
    error.rfc = this.errorsService.required;
  } else if (!rfcRegex.test(data.rfc)) {
    error.rfc = 'El RFC debe tener un formato válido de 12 o 13 caracteres';
  }

  // Validar cubículo
  if (!this.validatorService.required(data.cubiculo)) {
    error.cubiculo = this.errorsService.required;
  }

  // Validar área de investigación
  if (!this.validatorService.required(data.area_investigacion)) {
    error.area_investigacion = this.errorsService.required;
  } else if (!this.validatorService.numeric(data.area_investigacion)) {
    error.area_investigacion = this.errorsService.numeric;
  }

  // Validar materias
  if (!data.materias || data.materias.length === 0) {
    error.materias = 'Debes seleccionar al menos una materia';
  }

  return error;
}

// Método para registrar un nuevo maestro en el backend
public registrarMaestro(data: DatosMaestro): Observable<any> {
  return this.http.post<any>(
    `${environment.url_api}/maestros/`,
    data,
    { headers: this.getAuthHeaders() }
  );
}

// Método para obtener la lista de maestros registrados
public obtenerListaMaestros(): Observable<MaestroApi[]> {
  return this.http.get<MaestroApi[]>(
    `${environment.url_api}/lista-maestros/`,
    { headers: this.getAuthHeaders() }
  );
}
}
