export type SecurityRuleContext = {
    path: string;
    operation: 'get' | 'list' | 'create' | 'update' | 'delete' | 'write';
    requestResourceData?: any;
};

export class FirestorePermissionError extends Error {
    constructor(public context: SecurityRuleContext) {
        super(`FirestoreError: Missing or insufficient permissions.`);
        this.name = 'FirestorePermissionError';
        Object.setPrototypeOf(this, FirestorePermissionError.prototype);
    }
}
