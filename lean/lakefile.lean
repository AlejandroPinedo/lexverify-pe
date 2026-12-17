import Lake
open Lake DSL

package «lexverify» where
  leanOptions := #[⟨`autoImplicit, false⟩]

@[default_target]
lean_lib «LexVerify» where

@[default_target]
lean_lib «LexVerifyTests» where
