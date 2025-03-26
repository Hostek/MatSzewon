<script lang="ts">
    import { Toaster } from "svelte-sonner"
    import Buttons from "../components/Buttons.svelte"
    import Main from "../components/Main.svelte"
</script>

<Buttons />

<Main />

<Toaster richColors theme="dark" expand visibleToasts={5} duration={3000} />

<style lang="scss">
</style>
