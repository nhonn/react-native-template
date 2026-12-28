Pod::Spec.new do |s|
  s.name           = 'AgeSignal'
  s.version        = '1.0.0'
  s.summary        = 'Reads the age range shared by the OS'
  s.description    = 'Reads the age range shared by the OS through the Declared Age Range framework'
  s.license        = 'MIT'
  s.author         = 'react-native-template'
  s.homepage       = 'https://github.com/nhonn/react-native-template'
  # Expo's own minimum. The app target decides the real deployment target.
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  # iOS 26 and later only: a strong link would crash older versions at launch.
  s.weak_frameworks = 'DeclaredAgeRange'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }

  s.source_files = '**/*.{h,m,swift}'
end
