export interface Participant { id:string; alias:string; created_at:string }
export interface Session { id:string; participant_id:string; modality:string; emergency_type:string; magnitude:number|null; status:string; evacuation_time:number|null; started_at:string; finished_at:string|null }
export interface TrainingEvent { id:string; session_id:string; event_type:string; elapsed_seconds:number; event_data:Record<string,unknown>; created_at:string }
export interface Evaluation { id:string; session_id:string; status:string; score:number; analysis:string|null; recommendations:string[]|null; model:string; input_tokens:number|null; output_tokens:number|null }
