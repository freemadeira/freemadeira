// Metro turns an imported image into an asset reference, which React
// Native's and expo-image's <Image> take as their source.
declare module "*.jpg" {
  const source: number;
  export default source;
}

declare module "*.png" {
  const source: number;
  export default source;
}
