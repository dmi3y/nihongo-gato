function isBabelLoaderRule(rule) {
  if (!rule || typeof rule !== 'object') {
    return false;
  }

  const use = rule.use;
  if (!use || typeof use !== 'object' || Array.isArray(use)) {
    return false;
  }

  return typeof use.loader === 'string' && use.loader.includes('babel-loader');
}

module.exports = function overrideWebpackConfig(baseWebpackConfig) {
  const existingRules = baseWebpackConfig.module?.rules ?? [];

  const rules = existingRules.map((rule) => {
    if (!isBabelLoaderRule(rule)) {
      return rule;
    }

    const existingPresets = Array.isArray(rule.use.options?.presets)
      ? rule.use.options.presets
      : [];

    const filteredPresets = existingPresets.filter((preset) => {
      if (typeof preset === 'string') {
        return !preset.includes('@babel/preset-react');
      }

      if (Array.isArray(preset) && typeof preset[0] === 'string') {
        return !preset[0].includes('@babel/preset-react');
      }

      return true;
    });

    return {
      ...rule,
      use: {
        ...rule.use,
        options: {
          ...rule.use.options,
          presets: [
            ...filteredPresets,
            [
              require.resolve('@babel/preset-react'),
              {
                runtime: 'automatic',
              },
            ],
            require.resolve('@babel/preset-typescript'),
          ],
        },
      },
    };
  });

  rules.push(
    {
      test: /\.(png|jpe?g|gif|webp|avif)$/i,
      type: 'asset/resource',
    },
    {
      test: /\.svg$/i,
      type: 'asset/resource',
    },
  );

  return {
    ...baseWebpackConfig,
    module: {
      ...baseWebpackConfig.module,
      rules,
    },
  };
};
