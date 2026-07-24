export interface SessionInterface{
  id:string,
  name: string
  isCurrent?:boolean,
  startDate:string,
  endDate:string,
  createdAt:string,
  updatedAt:string
}