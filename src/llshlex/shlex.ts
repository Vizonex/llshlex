import assert from 'assert';
import { type LLParse, source } from 'llparse';
import {
  type IntDict, 
  ERROR
} from './constants';

const { Node } = source.node;

type Match = source.node.Match;
type Node = source.node.Node;

/** Exporting from llparse since these are more private and unexposed but helpful nevertheless... */
export declare type MatchSingleValue = string | number | Buffer;
/** Shortcut reference to llparse. */
export declare type MatchValue = MatchSingleValue | ReadonlyArray<MatchSingleValue>;


/** Declared for assistance with callback names. */
export declare type CallbackType = 'on_param_begin' | 'on_param_complete';


export interface IShlexResult {
  readonly entry: Node;
}


const WHITESPACE_CHARS = [' ','\t','\r', '\n'] as const;

export interface ICallbackMap {
    readonly onParamBegin: source.code.Code;
    readonly onParamComplete: source.code.Code;
};

export class LLShlex {
    private readonly llparse: LLParse;
    private readonly callback: ICallbackMap;
    private readonly span: source.Span;
    
    constructor(llparse: LLParse) {
        this.llparse = llparse;
        this.span = llparse.span(llparse.code.span("llshlex__on_param"));
        this.callback = {
            'onParamBegin': llparse.code.match("llshlex__on_param_begin"),
            'onParamComplete': llparse.code.match("llshlex__on_param_complete")
        }
    }
    private pause(msg: string, next?: Node): source.node.Pause {
        const res = this.llparse.pause(ERROR.PAUSED, msg);
        if (next !== undefined) {
            res.otherwise(next);
        }
        return res;
    }
    private invoke(name: CallbackType, next: Node): Node {
        let cb;
        let error_code;
        const p = this.llparse;
        switch (name) {
            case "on_param_begin":
                cb = this.callback.onParamBegin;
                error_code = ERROR.USER_CB_PARAM_BEGIN;
                break;
            case "on_param_complete":
                cb = this.callback.onParamComplete;
                error_code = ERROR.USER_CB_PARAM_COMPLETE;
                break;
            default:
                throw new Error('Unknown callback: ' + name);
        }
        return p.invoke(cb, {
              0: next,
              [ERROR.PAUSED]: this.pause(`${name} pause`, next),
            }, p.error(error_code, `\`${name}\` callback error`));
    }

    private start_param(next: Node): Node {
        return this.invoke('on_param_begin', this.span.start(next));
    }

    private end_param(next: Node) : Node {
        /* normally is peeked at from input so skipTo */
        return this.span.end().skipTo(this.invoke('on_param_complete', next));
    }

    private token(name: string, escape: boolean, delim: MatchValue, next: Node){
        const p = this.llparse;
        const node = p.node(name);
        if (escape){
            const escape_node = p.node(`escape_${name}`);
            node
                .peek(delim, this.end_param(next))
                .match('\\', escape_node)
                .skipTo(node);
            /* escape next token */
            escape_node.skipTo(node);
        } else {
            /* if there comes a time when a token is deemed unworthy of needing escaping... */
            node.peek(delim, this.end_param(next)).skipTo(node);
        }
        return this.start_param(node);
    }

    public build() : IShlexResult {
        const p = this.llparse;
        p.property('ptr', 'settings');
        const whitespace = p.node('whitespace');

        whitespace
            .match(WHITESPACE_CHARS, whitespace)
            .match('\"', this.token('double_quote', true, '\"', whitespace))
            .match('\'', this.token('single_quote', true, '\'', whitespace))
            .otherwise(this.token('word', true, WHITESPACE_CHARS, whitespace));
        
        return {"entry": whitespace};
    }
}
