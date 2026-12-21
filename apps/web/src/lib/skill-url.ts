import url from '../../../skill/dist/searchunveil-skill.zip?url';

// If a network interruption blocks the on-demand module, hosted users
// can still download the original ZIP. Offline uses the embedded copy.
export const skillUrl = import.meta.env.MODE === 'standalone' ? '' : url;
