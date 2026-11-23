# llshlex
A Small but rather useful Parser for parsing shell commands inspired by llhttp and shlex python libraries.


## The Whys
While shlex has had a useful life as a python library it sometimes may not devlier the speed or performance 
desired, having used shlex in my own libraries such as winloop to solve some of the problems faced when 
sending off commands to libuv to create subprocesses which involves rejoining a string and fixing up
user inputs as well as unicode characters and more, I knew eventually something faster would have to 
be utilized and implemented. Having had previous skills and knowlegde with llhttp and llparse including writting a 
python parody of llparse (believe it or not). I took to time to manually enter the code in and use 
llhttp as a template. This library works excatly like llhttp but with a few less apis involved
as it's not entirely a protocol but rather a list of known rules when splitting up arguments out of a string.

## API
The following callbacks can return 0 (proceed normally), -1 (error) or SLE_PAUSED (pause the parser):
- ``


