declare const AMap: any;

declare module '@amap/amap-jsapi-loader' {
  interface LoadOptions {
    key: string;
    version: string;
    plugins?: string[];
  }
  function load(options: LoadOptions): Promise<any>;
  export default { load };
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}
