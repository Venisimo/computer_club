export interface Controller {
    Create(req: any, res: any): Promise<any>;
    
    Get(req: any, res: any): Promise<any>;
    
    Update(req: any, res: any): Promise<any>;
    
    Delete(req: any, res: any): Promise<any>;
}