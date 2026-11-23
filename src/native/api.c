#include <stdlib.h>
#include <stdio.h>
#include <string.h>

#include "llshlex.h"

/* Same Build as llhttp but a bit smaller due to the API being smaller. */

#define CALLBACK_MAYBE(PARSER, NAME)                               \
    do                                                             \
    {                                                              \
        const llshlex_settings_t *settings;                        \
        settings = (const llshlex_settings_t *)(PARSER)->settings; \
        if (settings == NULL || settings->NAME == NULL)            \
        {                                                          \
            err = 0;                                               \
            break;                                                 \
        }                                                          \
        err = settings->NAME((PARSER));                            \
    } while (0)

#define SPAN_CALLBACK_MAYBE(PARSER, NAME, START, LEN)                            \
    do                                                                           \
    {                                                                            \
        const llshlex_settings_t *settings;                                      \
        settings = (const llshlex_settings_t *)(PARSER)->settings;               \
        if (settings == NULL || settings->NAME == NULL)                          \
        {                                                                        \
            err = 0;                                                             \
            break;                                                               \
        }                                                                        \
        err = settings->NAME((PARSER), (START), (LEN));                          \
        if (err == -1)                                                           \
        {                                                                        \
            err = SLE_USER;                                                      \
            llshlex_set_error_reason((PARSER), "Span callback error in " #NAME); \
        }                                                                        \
    } while (0)



void llshlex_init(llshlex_t* parser, const llshlex_settings_t* settings) {
  llshlex__internal_init(parser);
  parser->settings = (void*) settings;
}

llshlex_errno_t llshlex_get_errno(const llshlex_t *parser){
    return (llshlex_errno_t)parser->error;
}

const char *llshlex_get_error_reason(const llshlex_t *parser){
    return parser->reason;
}

void llshlex_set_error_reason(llshlex_t *parser, const char *reason){
    parser->reason = reason;
}

void llshlex_settings_init(llshlex_settings_t* settings) {
  memset(settings, 0, sizeof(*settings));
}

llshlex_errno_t llshlex_execute(llshlex_t* parser, const char* data, size_t len) {
  return llshlex__internal_execute(parser, data, data + len);
}



const char* llshlex_errno_name(llshlex_errno_t err) {
#define SHLEX_ERRNO_GEN(CODE, NAME, _) case SLE_##NAME: return "SLE_" #NAME;
  switch (err) {
    SHLEX_ERRNO_MAP(SHLEX_ERRNO_GEN)
    default: abort();
  }
#undef SHLEX_ERRNO_GEN
}

/* Callbacks */

int llshlex__on_param(
    llshlex_t* s, const unsigned char* p,
    const unsigned char* endp){
    int err;
    SPAN_CALLBACK_MAYBE(s, on_param, p, endp - p);
    return err;
};

int llshlex__on_param_begin(
    llshlex_t* s, const unsigned char* p,
    const unsigned char* endp){
    int err;
    CALLBACK_MAYBE(s, on_param_begin);
    return err;
};

int llshlex__on_param_complete(
    llshlex_t* s, const unsigned char* p,
    const unsigned char* endp){
    int err;
    CALLBACK_MAYBE(s, on_param_complete);
    return err;
};


/* Private */

void llshlex__debug(
    llshlex_t* s, 
    const char* p, 
    const char* endp,
    const char* msg
) {
  if (p == endp) {
    fprintf(stderr, "p=%p next=null debug=%s\n", s, msg);
  } else {
    fprintf(stderr, "p=%p next=%02x debug=%s\n", s, *p, msg);
  }
}
