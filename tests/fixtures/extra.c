#include <stdlib.h>

#include "fixture.h"

/* TODO: Test these spans, current these aren't accounted for. */

int llshlex__on_param(llparse_t* state, const char* p, const char* endp){
    if (llparse__in_bench)
        return 0;
    return llparse__print_span("param", p, endp);
}

int llshlex__on_param_begin(llparse_t* state, const char* p, const char* endp){
    if (llparse__in_bench)
        return 0;
    return llparse__print_span("param begin", p, endp);
}

int llshlex__on_param_complete(llparse_t* state, const char* p, const char* endp){
    if (llparse__in_bench)
        return 0;
    return llparse__print_span("param complete", p, endp);
}

