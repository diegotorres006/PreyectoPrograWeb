export interface Advisory {
  id?: string;
  programmerId: string;
  programmerName: string;
  // 👇 AGREGA ESTAS LÍNEAS PARA CORREGIR EL ERROR
  studentEmail: string; 
  studentName?: string;
  // ---------------------------------------------
  date: string;
  time: string;
  topic?: string; 
  comment?: string; // Mantenlo por compatibilidad con tu home.ts
  status: 'Pendiente' | 'Aprobada' | 'Rechazada';
  programmerResponse?: string; // Para el mensaje del programador
}