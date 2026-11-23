#ifndef __LLSHLEX_NATIVE_API_H__
#define __LLSHLEX_NATIVE_API_H__

#ifdef __cplusplus
extern "C" {
#endif /* __cplusplus */

#include <stddef.h>

#if defined(__wasm__)
#define LLSHLEX_EXPORT __attribute__((visibility("default")))
#elif defined(_WIN32)
#define LLSHLEX_EXPORT __declspec(dllexport)
#else
#define LLSHLEX_EXPORT
#endif


typedef llshlex__internal_t llshlex_t;
typedef struct llshlex_settings_s llshlex_settings_t;

typedef int (*llshlex_data_cb)(llshlex_t*, const char *at, size_t length);
typedef int (*llshlex_cb)(llshlex_t*);
 

struct llshlex_settings_s {
    /// @brief calls when parser has detected a new token.
    /// @return `0` when successful, -1 on error, 
    /// SLE_PAUSED when needing to pause the parser.
    llshlex_cb on_param_begin;
    
    /// @brief calls when a shell parameter has completed parsing.
    /// @return `0` when successful, -1 on error, 
    /// SLE_PAUSED when needing to pause the parser.
    llshlex_cb on_param_complete;

    /// @brief Span callback for the each shell parameter passed into the parser.
    /// @return -1 for error and 0 for success.
    llshlex_data_cb on_param;
};


/// @brief initalizes the parser
/// @param parser the parser to initailize
/// @param settings the callbacks to add to the parser
LLSHLEX_EXPORT 
void llshlex_init(llshlex_t* parser, const llshlex_settings_t* settings);


/// @brief obtains the error from the parser.
/// @param parser the parser to obtain the error from.
LLSHLEX_EXPORT
llshlex_errno_t llshlex_get_errno(const llshlex_t *parser);


/// @brief obtains the reason for failure.
/// @param parser the parser to obtain the error reason from.
/// @return the error string.
LLSHLEX_EXPORT 
const char *llshlex_get_error_reason(const llshlex_t *parser);


/// @brief sets the error reason to the parser.
/// @param parser the parser to set the error to.
/// @param reason the reason for failure.
LLSHLEX_EXPORT
void llshlex_set_error_reason(llshlex_t *parser, const char *reason);


/// @brief initializes settings and cleans up previous settings
/// @param settings the settings to be initalized.
LLSHLEX_EXPORT
void llshlex_settings_init(llshlex_settings_t* settings);


/// @brief executes the parser stream, this can be ran multiple times as needed.
/// @param parser the parser to run.
/// @param data the input to parse.
/// @param len the length of the input given.
/// @return an error number if `SLE_OK` is returned then the parser was successful.
LLSHLEX_EXPORT
llshlex_errno_t llshlex_execute(llshlex_t* parser, const char* data, size_t len);


/// @brief obtains the error's given name as a string.
/// @param err the error to convert to a string.
/// @return the string of the error's given name.
LLSHLEX_EXPORT
const char* llshlex_errno_name(llshlex_errno_t err);


#ifdef __cplusplus
}
#endif /* __cplusplus */
#endif /* __LLSHLEX_NATIVE_API_H__ */