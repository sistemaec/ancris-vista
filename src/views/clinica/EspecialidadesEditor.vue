<template>
  <div>
    <b-row>
      <b-colxx xxs="12">
        <piaf-breadcrumb :heading="$t('vista.clinica.especialidades.editor-titulo')"/>
        <div class="separator mb-5"></div>
      </b-colxx>
    </b-row>
    <b-row>
      <b-colxx xxs="12" sm="6">
        <b-form-group :label="$t('vista.ventas.clientes.campos.codigo')">
          <b-form-input type="text" v-model="especialidad.codigo"/>
        </b-form-group>
      </b-colxx>
      <b-colxx xxs="12" sm="6">
        <b-form-group :label="$t('vista.clinica.especialidades.campos.descripcion')">
          <b-form-input type="text" v-model="especialidad.descripcion" :state="!$v.especialidad.descripcion.$error"/>
          <b-form-invalid-feedback>{{ $t('vista.clinica.especialidades.validacion.descripcion') }}</b-form-invalid-feedback>
        </b-form-group>
      </b-colxx>
    </b-row>  
    <div class="mt-4">
      <b-overlay 
        :show="procesando" 
        opacity=0.6
        spinner-small
        spinner-variant="primary"
        class="d-inline-block"
        @hidden="ocultaOverlay"
      >
        <b-button ref="btGuardar" :disabled="procesando" @click="guardar()" variant="success">{{ $t('vista.comandos.guardar') }}</b-button>
      </b-overlay>  
      <b-button ref="btCancelar" :disabled="procesando" @click="cancelar()" variant="primary" class="ml-4">{{ $t('vista.comandos.cancelar') }}</b-button>
    </div>
  </div>  
</template>

<script>
const { required } = require("vuelidate/lib/validators");
export default {
  data: function () {
    return {
      especialidad: {
        id: 0,
        codigo: '',
        descripcion: '',
        estado: 0
      },
      procesando: false
    }
  },
  validations: {
    especialidad: {
      descripcion: {
        required
      }
    }
  },
  computed: {
    tituloAccion: function() {
      let res = this.$t('vista.comandos.nuevo');
      if (this.especialidad.id > 0) 
        res = this.$t('vista.comandos.modificar');
      return res;
    }
  },
  methods: {
    ocultaOverlay() {
      this.$refs.btGuardar.focus();
    },
    cancelar() {
      this.$router.back();
    },
    guardar() {
      this.$v.$touch();
      if (this.$v.$invalid) {
        this.$notify("warning",
          this.$t("vista.comandos.guardar-canot"),
          this.$t("vista.transacciones.guardar-error"),
          { duration: 3000, permanent: false });
      } else {
        this.procesando = true;
        if (this.especialidad.id == 0) {
          // Validar especialidad existe
          this.$store
            .dispatch("clinica/especialidadRegistrada", { 
              id: this.especialidad.id,
              codigo: this.especialidad.codigo,
              descripcion: this.especialidad.descripcion })
            .then(function(res) {
              if (res.status == 200) {  
                this.procesarGuardado();
              } else {
                this.$notify("warning",
                  this.$t("vista.comandos.guardar-canot"),
                  res.data,
                  { duration: 3000, permanent: false });
              }
              this.procesando = false;
            }.bind(this))
            .catch(function(e) {
              let msg = this.$t("vista.transacciones.guardar-error");
              if (e.response.data != undefined)
                msg = e.response.data;
              this.procesando = false;
              this.$notify("danger",
                this.$t("vista.comandos.guardar") + " " + this.$t("vista.clinica.especialidades.denominacion"),
                msg,
                { duration: 3000, permanent: false });
            }.bind(this));
          this.procesando = false;  
        } else {
          this.procesarGuardado();
          this.procesando = false;
        }
      }
    },
    procesarGuardado() {
      this.$store
        .dispatch("clinica/especialidadGuardar", this.especialidad)
        .then(function(res) {
          if (res.status <= 201) {
            this.$notify("success",
              this.$t("vista.comandos.guardar") + " " + this.$t("vista.clinica.especialidades.denominacion"), 
              res.data.msj,
              { duration: 3000, permanent: false });
            this.$router.back();
          } else {
            this.$notify("warning",
              this.$t("vista.comandos.guardar") + " " + this.$t("vista.clinica.especialidades.denominacion"),
              res.data.msj,
              { duration: 3000, permanent: false });
          }
          this.procesando = false;
        }.bind(this))
        .catch(function(e) {
          this.procesando = false;
          let msj = this.$t('vista.transacciones.guardar-error');
          console.log(e)
          if (e.response.data.msj != undefined);
            msj = e.response.data.msj;
          this.$notify("danger",
            this.$t("vista.comandos.guardar") + " " + this.$t("vista.clinica.especialidades.denominacion"),
            msj,
            { duration: 3000, permanent: false });  
        }.bind(this)
      );  
    }
  },
  mounted() {
    if (this.$route.params.id > 0) {
      this.especialidad.id = this.$route.params.dato.id;
      this.especialidad.codigo = this.$route.params.dato.codigo;
      this.especialidad.descripcion = this.$route.params.dato.descripcion;
      this.especialidad.estado = this.$route.params.dato.estado;
    }
  }
}
</script>
