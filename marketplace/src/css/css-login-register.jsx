import styled from 'styled-components';

export const StyledWrapper = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;   
  background: #6e6e6eff;

.form {
  --input-focus: #2d8cf0;
  --font-color: #323232;
  --font-color-sub: #666;
  --bg-color: #fff;
  --main-color: #323232;
  padding: 2rem;
  background: lightgrey;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 2rem;
  border-radius: 0.5rem;
  border: 3px solid var(--main-color);
  box-shadow: 0.4rem 0.4rem var(--main-color);
  max-width: 31rem;   
  width: 100%;
}

.title {
  color: var(--font-color);
  font-weight: 900;
  font-size: 1.5rem;   
  margin-bottom: 1rem;
}

.title span {
  color: var(--font-color-sub);
  font-weight: 600;
  font-size: 1.1rem;   
}

.input {
  width: 100%;
  height: 2.8rem;      
  border-radius: 0.5rem;
  border: 2px solid var(--main-color);
  background-color: var(--bg-color);
  box-shadow: 0.4rem 0.4rem var(--main-color);
  font-size: 1rem;
  font-weight: 600;
  color: var(--font-color);
  padding: 0.6rem 1rem;
  outline: none;
}

.input::placeholder {
  color: var(--font-color-sub);
  opacity: 0.8;
}

.input:focus {
  border: 2px solid var(--input-focus);
}

.login-with {
  display: flex;
  gap: 1.5rem;
}

.button-log {
  cursor: pointer;
  width: 3rem;      
  height: 3rem;
  border-radius: 100%;
  border: 2px solid var(--main-color);
  background-color: var(--bg-color);
  box-shadow: 0.3rem 0.3rem var(--main-color);
  color: var(--font-color);
  font-size: 1.4rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

.icon {
  width: 1.5rem;
  height: 1.5rem;
  fill: var(--main-color);
}

.button-log:active, .button-confirm:active {
  box-shadow: 0px 0px var(--main-color);
  transform: translate(3px, 3px);
}

.button-confirm {
  margin: 2rem auto 0 auto;
  width: 9rem;      
  height: 2.8rem;
  border-radius: 0.4rem;
  border: 2px solid var(--main-color);
  background-color: var(--bg-color);
  box-shadow: 0.4rem 0.4rem var(--main-color);
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--font-color);
  cursor: pointer;
}
`