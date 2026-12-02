// server/src/utils/validation.js
//
// A functionally cohesive (Lecture 4) validation helper,
// extracted proactively to avoid duplicating the same
// check inside both AuthService and PostService.

export class ValidationError extends Error 
{
    constructor(message, code) 
    {
        super(message);
        this.code = code;
        this.status = 400; // read by errorHandler: bad input is the client's error, not a 500
    }
}
export function assertNonEmpty(value, fieldName, code) 
{
    if (typeof value !== "string" || value.trim().length === 0)
    {
        throw new ValidationError(`${fieldName} is required.`, code);
    }
}