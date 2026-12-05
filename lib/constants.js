const httpClientFreeSocketTimeout = 55000;

// Average lifetime of a socket: each one gets a random lifetime between 50%
// and 150% of this value.
const httpClientSocketTTL = 300000;

const InternalError = {
    code: 500,
    description: 'We encountered an internal error. Please try again.',
    InternalError: true,
};

const InvalidParameterValue = {
    code: 400,
    description: 'An invalid or out-of-range value was supplied for the input parameter.',
    InvalidParameterValue: true,
};

const Forbidden = {
    code: 403,
    description: 'Authentication failed.',
    Forbidden: true,
};

const WrongFormat = {
    code: 400,
    description: 'Data entered by the user has a wrong format.',
    WrongFormat: true,
};

const EntityDoesNotExist = {
    code: 404,
    description: 'Not found.',
    EntityDoesNotExist: true,
};

module.exports = {
    httpClientFreeSocketTimeout,
    httpClientSocketTTL,
    InternalError,
    InvalidParameterValue,
    Forbidden,
    WrongFormat,
    EntityDoesNotExist,
};
