// One source of truth for allowed values. Models, validators and the Swagger docs
// all import these, so adding a new opportunity type is a one-line change.

export const OPP_TYPES=['tender','grant','rfp','eoi'];
export const ORG_TYPES=['business','ngo','cbo','consultancy'];
export const MATCH_STATUSES=['new','saved','dismissed','applying','submitted'];
export const CHECKLIST_STATUSES=['met','missing','unknown'];